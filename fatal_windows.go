package main

import (
	"os"
	"os/exec"
	"unsafe"

	"golang.org/x/sys/windows"
)

const windowsApp, saveFirst = true, false

// fatal shows a message box: a windowed app has no console to print to.
func fatal(err error) {
	t, _ := windows.UTF16PtrFromString("Tez Reader could not start.\n\n" + err.Error())
	c, _ := windows.UTF16PtrFromString("Tez Reader")
	_, _ = windows.MessageBox(0, t, c, windows.MB_ICONERROR)
	os.Exit(1)
}

func showFolder(dir string) {
	c := exec.Command("explorer.exe", dir)
	if c.Start() == nil {
		go func() { _ = c.Wait() }() // Explorer reports failure even when it worked
	}
}

// running reports whether the window of another Tez Reader is open. The names
// are the ones Wails gives its hidden window for SingleInstanceLock.
func running() bool {
	class, _ := windows.UTF16PtrFromString("wails-app-" + instance + "-sic")
	name, _ := windows.UTF16PtrFromString("wails-app-" + instance + "-siw")
	h, _, _ := windows.NewLazySystemDLL("user32.dll").NewProc("FindWindowW").Call(uintptr(unsafe.Pointer(class)), uintptr(unsafe.Pointer(name)))
	return h != 0
}
