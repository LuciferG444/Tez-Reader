// devserver runs the same app in a normal browser, for tests only.
package main

import (
	"flag"
	"log"
	"net/http"
	"os"
	"path/filepath"

	"tezreader/server"
	"tezreader/voice"
)

func main() {
	if voice.Main() {
		return
	}
	addr := flag.String("addr", "127.0.0.1:8765", "")
	dir := flag.String("data", "", "")
	pick := flag.String("pick", "", "")
	save := flag.String("save", "", "")
	start := flag.String("start", "", "")
	lib := flag.String("lib", "", "")
	dst := flag.String("dir", "", "")
	flag.Parse()
	if *lib == "" {
		*lib = filepath.Join(*dir, "library")
	}
	s, err := server.New(*dir, *lib, os.DirFS("frontend"))
	if err != nil {
		log.Fatal(err)
	}
	s.PickOpen = func() (string, error) { return *pick, nil }
	s.PickSave = func(string, string) (string, error) { return *save, nil }
	s.PickDir = func() (string, error) { return *dst, nil }
	s.Show = func(d string) { log.Println("show", d) }
	s.CopyAll()
	s.Browse = func(u string) { log.Println("browse", u) }
	s.Startup = func() string { v := *start; *start = ""; return v }
	log.Fatal(http.ListenAndServe(*addr, s))
}
