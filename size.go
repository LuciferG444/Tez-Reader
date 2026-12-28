package main

const minW, minH = 640, 480

// within limits a window to the free screen area, leaving a small margin, but
// never below the smallest size the layout supports.
func within(w, h, freeW, freeH int) (int, int) {
	return max(min(w, freeW-16), minW), max(min(h, freeH-16), minH)
}
