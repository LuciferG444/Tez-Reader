package epub

import (
	"archive/zip"
	"bytes"
	"encoding/xml"
	"io"
	"os"
	"path/filepath"
	"regexp"
	"strings"

	"golang.org/x/net/html"

	"tezreader/rules"
)

var ncxText = regexp.MustCompile(`(?s)(<(?:\w+:)?text>)(.*?)(</(?:\w+:)?text>)`)

func escape(s string) string {
	var b bytes.Buffer
	_ = xml.EscapeText(&b, []byte(s))
	return b.String()
}

func xhtml(doc *html.Node) ([]byte, error) {
	Walk(doc, func(n *html.Node) bool {
		if n.Type == html.CommentNode && n.Parent != nil {
			// "--" is legal in HTML comments but not in XML.
			n.Data = strings.ReplaceAll(n.Data, "--", "- -")
		}
		if n.Type == html.ElementNode {
			switch n.Data {
			case "html":
				if Attr(n, "xmlns") == "" {
					SetAttr(n, "xmlns", "http://www.w3.org/1999/xhtml")
				}
				n.Attr = dedupe(n.Attr)
			case "svg":
				if Attr(n, "xmlns") == "" {
					SetAttr(n, "xmlns", "http://www.w3.org/2000/svg")
				}
				has := false
				for _, a := range n.Attr {
					has = has || a.Key == "xmlns:xlink" || a.Namespace == "xmlns" && a.Key == "xlink"
				}
				if !has {
					n.Attr = append(n.Attr, html.Attribute{Key: "xmlns:xlink", Val: "http://www.w3.org/1999/xlink"})
				}
			}
		}
		return true
	})
	var b bytes.Buffer
	b.WriteString("<?xml version=\"1.0\" encoding=\"utf-8\"?>\n")
	err := html.Render(&b, doc)
	return b.Bytes(), err
}

func dedupe(in []html.Attribute) []html.Attribute {
	seen := map[string]bool{}
	out := in[:0]
	for _, a := range in {
		if k := a.Namespace + ":" + a.Key; !seen[k] {
			seen[k] = true
			out = append(out, a)
		}
	}
	return out
}

// Export writes a new EPUB with all edits, translations and word rules applied.
// Files that did not change are copied byte for byte.
func (b *Book) Export(dst string, edits func(ch int) map[int]Edit, m *rules.Matcher, title func(string, int) string, lang string, pics []Pic) (err error) {
	inCh := map[int][]Pic{}
	for _, p := range pics {
		inCh[p.Ch] = append(inCh[p.Ch], p)
	}
	tmp, err := os.CreateTemp(filepath.Dir(dst), ".tez-*.tmp")
	if err != nil {
		return err
	}
	defer func() {
		tmp.Close()
		if err != nil {
			os.Remove(tmp.Name())
		}
	}()
	zw := zip.NewWriter(tmp)
	w, err := zw.CreateHeader(&zip.FileHeader{Name: "mimetype", Method: zip.Store})
	if err != nil {
		return err
	}
	if _, err = io.WriteString(w, "application/epub+zip"); err != nil {
		return err
	}
	for _, z := range b.zr.File {
		name, mine := b.name(z)
		if !mine || name == "mimetype" || strings.HasSuffix(name, "/") {
			continue
		}
		var data []byte
		ch, isCh := b.Chapter(name)
		switch {
		case isCh || name == b.NavPath:
			var ed map[int]Edit
			if isCh {
				ed = edits(ch)
			}
			if len(ed) == 0 && len(inCh[ch]) == 0 && m.Empty() && name != b.NavPath && !b.loose {
				break
			}
			raw, e := ReadEntry(z)
			if e != nil {
				return e
			}
			doc, e := ParseHTML(raw)
			if e != nil {
				return e
			}
			if name == b.NavPath {
				if nav := findNav(doc); nav != nil {
					b.exportNav(nav, title)
				}
			}
			if isCh {
				bl := Blocks(doc)
				Overlay(bl, ed, m)
				b.placePics(bl, name, inCh[ch])
			}
			if data, err = xhtml(doc); err != nil {
				return err
			}
		case name == b.NCXPath:
			raw, e := ReadEntry(z)
			if e != nil {
				return e
			}
			data = b.exportNCX(raw, title)
		case name == b.OPF && (b.loose || lang != "" || len(pics) > 0):
			raw, e := ReadEntry(z)
			if e != nil {
				return e
			}
			if data = raw; b.loose {
				data = bytes.Replace(data, []byte(looseTitle), []byte(escape(b.Title)), 1)
			}
			if lang != "" || len(pics) > 0 {
				data = toUTF8(data)
			}
			if lang != "" {
				data = opfLang.ReplaceAll(data, []byte("${1}"+escape(lang)+"${2}"))
			}
			data = listPics(data, pics)
		}
		if data == nil {
			if name != z.Name {
				if data, err = ReadEntry(z); err != nil {
					return err
				}
			} else if err = zw.Copy(z); err != nil {
				return err
			} else {
				continue
			}
		}
		w, e := zw.CreateHeader(&zip.FileHeader{Name: name, Method: zip.Deflate, Modified: z.Modified})
		if e != nil {
			return e
		}
		if _, err = w.Write(data); err != nil {
			return err
		}
	}
	for _, p := range pics {
		data, e := os.ReadFile(p.File)
		if e != nil {
			return e
		}
		w, e := zw.CreateHeader(&zip.FileHeader{Name: b.picPath(p), Method: zip.Store})
		if e != nil {
			return e
		}
		if _, err = w.Write(data); err != nil {
			return err
		}
	}
	if err = zw.Close(); err != nil {
		return err
	}
	if err = tmp.Close(); err != nil {
		return err
	}
	return os.Rename(tmp.Name(), dst)
}

var opfLang = regexp.MustCompile(`(<dc:language[^>]*>)[^<]*(</dc:language>)`)

func (b *Book) exportNav(nav *html.Node, title func(string, int) string) {
	Walk(nav, func(n *html.Node) bool {
		if n.Type == html.ElementNode && n.Data == "a" {
			old := Squash(Text(n))
			if ch, ok := b.Chapter(b.Resolve(b.NavPath, Attr(n, "href"))); ok {
				if t := title(old, ch); t != old {
					SetInline(n, t)
				}
			}
			return false
		}
		return true
	})
}

var ncxSrc = regexp.MustCompile(`(?s)<(?:\w+:)?content[^>]*\bsrc\s*=\s*["']([^"']+)["']`)

func (b *Book) exportNCX(raw []byte, title func(string, int) string) []byte {
	raw = toUTF8(raw)
	var out bytes.Buffer
	p := 0
	for _, m := range ncxText.FindAllSubmatchIndex(raw, -1) {
		out.Write(raw[p:m[4]])
		p = m[5]
		old := Squash(html.UnescapeString(string(raw[m[4]:m[5]])))
		ch := -1
		// The label comes before its <content>; stay inside this navPoint.
		rest := raw[m[1]:min(len(raw), m[1]+2000)]
		if s := ncxSrc.FindSubmatchIndex(rest); s != nil && !ncxText.Match(rest[:s[0]]) {
			if c, ok := b.Chapter(b.Resolve(b.NCXPath, html.UnescapeString(string(rest[s[2]:s[3]])))); ok {
				ch = c
			}
		}
		if t := title(old, ch); t != old {
			out.WriteString(escape(t))
		} else {
			out.Write(raw[m[4]:m[5]])
		}
	}
	out.Write(raw[p:])
	return out.Bytes()
}
