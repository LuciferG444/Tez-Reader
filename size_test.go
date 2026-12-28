package main

import (
	"os"
	"regexp"
	"strings"
	"testing"
)

func TestWithin(t *testing.T) {
	for _, c := range [][6]int{
		{1240, 860, 1920, 1032, 1240, 860}, // fits
		{1240, 860, 1536, 816, 1240, 800},  // 1080p laptop at 125%
		{1240, 860, 1280, 672, 1240, 656},  // 1080p laptop at 150%
		{100, 100, 1920, 1032, minW, minH},
	} {
		if w, h := within(c[0], c[1], c[2], c[3]); w != c[4] || h != c[5] {
			t.Error(c, w, h)
		}
	}
}

// The About box shows the version that the build uses.
func TestVersion(t *testing.T) {
	w, _ := os.ReadFile("wails.json")
	m, _ := assets.ReadFile("frontend/menu.js")
	v := regexp.MustCompile(`VERSION = '([\d.]+)'`).FindSubmatch(m)
	if v == nil || !strings.Contains(string(w), `"productVersion": "`+string(v[1])+`"`) {
		t.Fatalf("menu.js has %s, wails.json differs", v)
	}
}
