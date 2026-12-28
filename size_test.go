package main

import "testing"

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
