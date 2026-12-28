package server

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"sort"
	"strconv"
	"strings"

	"tezreader/cast"
	"tezreader/store"
	"tezreader/voice"
)

type sayReq struct {
	Text  string `json:"text"`
	Lang  string `json:"lang"`
	Voice int    `json:"voice"`
	Round int64  `json:"round"`
}

// say reads a short text aloud. The audio is played at once and never saved.
func (s *Server) say(ctx context.Context, v sayReq) ([]byte, error) {
	v.Text = strings.TrimSpace(v.Text)
	if v.Text == "" || len(v.Text) > 4000 {
		return nil, errors.New("this text is too long to read aloud")
	}
	if !s.Voice.Ready() {
		return nil, errors.New("the offline voices are not on this PC yet. Get them in Voices")
	}
	for _, x := range voice.Voices {
		if x.SID == v.Voice && x.Lang == v.Lang {
			return s.Voice.Say(ctx, v.Text, v.Lang, v.Voice, v.Round)
		}
	}
	return nil, errors.New("that voice does not exist")
}

type bookCast struct {
	rev  int
	text [][]string
	cast *cast.Cast
}

// cast reads a novel once to find its characters, and again after edits.
func (s *Server) cast(id string) (*bookCast, error) {
	b, err := s.book(id)
	if err != nil {
		return nil, err
	}
	s.castMu.Lock()
	defer s.castMu.Unlock()
	rev := s.St.Revision()
	if c := s.casts[id]; c != nil && c.rev == rev {
		return c, nil
	}
	t := s.visible(b)
	c := &bookCast{rev, t, cast.New(t)}
	s.casts = map[string]*bookCast{id: c} // one novel at a time is enough
	return c, nil
}

type personOut struct {
	Name  string `json:"name"`
	Lines int    `json:"lines"`
	Guess string `json:"guess"` // the gender the text suggests
	store.Role
}

func (s *Server) people(id string) (any, error) {
	c, err := s.cast(id)
	if err != nil {
		return nil, err
	}
	v, err := s.St.Voices(id)
	if err != nil {
		return nil, err
	}
	out := []personOut{}
	for _, p := range c.cast.People {
		out = append(out, personOut{p.Name, p.Lines, p.Gender, v.Roles[p.Name]})
		delete(v.Roles, p.Name)
	}
	for n, r := range v.Roles { // renamed, or added by hand
		out = append(out, personOut{Name: n, Role: r})
	}
	sort.SliceStable(out, func(i, j int) bool { return out[i].Lines > out[j].Lines })
	return out, nil
}

func (s *Server) speech(id string, ch int) (any, error) {
	c, err := s.cast(id)
	if err != nil {
		return nil, err
	}
	if ch < 0 || ch >= len(c.text) {
		return nil, errors.New("that chapter does not exist")
	}
	v, err := s.St.Voices(id)
	if err != nil {
		return nil, err
	}
	fix, sex := map[int]string{}, map[string]string{}
	for k, who := range v.Lines {
		if a, b, _ := strings.Cut(k, ":"); a == strconv.Itoa(ch) {
			n, _ := strconv.Atoi(b)
			fix[n] = who
		}
	}
	for n, r := range v.Roles {
		sex[n] = r.Gender
	}
	return c.cast.Chapter(c.text[ch], fix, sex), nil
}

func (s *Server) voiceRoutes() {
	s.get("/api/cast", func(r *http.Request) (any, error) { return s.people(r.URL.Query().Get("b")) })
	s.get("/api/speech", func(r *http.Request) (any, error) {
		ch, err := strconv.Atoi(r.URL.Query().Get("ch"))
		if err != nil {
			return nil, errors.New("that chapter does not exist")
		}
		return s.speech(r.URL.Query().Get("b"), ch)
	})
	post(s, "/api/cast", func(v struct {
		Book string `json:"b"`
		Name string `json:"name"`
		store.Role
	}) (any, error) {
		return ok{}, s.St.SetRole(v.Book, strings.TrimSpace(v.Name), v.Role)
	})
	post(s, "/api/cast/line", func(v struct {
		Book  string `json:"b"`
		Ch    int    `json:"ch"`
		Block int    `json:"block"`
		Who   string `json:"who"`
	}) (any, error) {
		return ok{}, s.St.SetSpeaker(v.Book, v.Ch, v.Block, strings.TrimSpace(v.Who))
	})
	s.get("/api/voices", func(*http.Request) (any, error) {
		return map[string]any{"status": s.Voice.Status(), "voices": voice.Voices}, nil
	})
	post(s, "/api/voices", func(v struct{ Do string }) (any, error) {
		switch v.Do {
		case "download":
			s.Voice.Download()
		case "cancel":
			s.Voice.Cancel()
		case "remove":
			return ok{}, s.Voice.Remove()
		}
		return ok{}, nil
	})
	s.mux.HandleFunc("POST /api/say", func(w http.ResponseWriter, r *http.Request) {
		var v sayReq
		err := json.NewDecoder(io.LimitReader(r.Body, 1<<20)).Decode(&v)
		var b []byte
		if err == nil {
			b, err = s.say(r.Context(), v)
		}
		if err != nil {
			fail(w, err)
			return
		}
		w.Header().Set("Content-Type", "audio/wav")
		w.Header().Set("Cache-Control", "no-store")
		_, _ = w.Write(b)
	})
}
