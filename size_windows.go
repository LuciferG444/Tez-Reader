package main

import (
	"unsafe"

	"golang.org/x/sys/windows"
)

// fit shrinks a window to the space beside the taskbar. A taller window would
// be centered with its title bar, and the buttons on it, above the screen.
func fit(w, h int) (int, int) {
	user32 := windows.NewLazySystemDLL("user32.dll")
	var r windows.Rect
	const getWorkArea = 0x30
	if ok, _, _ := user32.NewProc("SystemParametersInfoW").Call(getWorkArea, 0, uintptr(unsafe.Pointer(&r)), 0); ok == 0 {
		return w, h
	}
	dpi := 96
	if p := user32.NewProc("GetDpiForSystem"); p.Find() == nil {
		if d, _, _ := p.Call(); d > 0 {
			dpi = int(d)
		}
	}
	return within(w, h, int(r.Right-r.Left)*96/dpi, int(r.Bottom-r.Top)*96/dpi)
}
