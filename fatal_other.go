//go:build !windows

package main

import (
	"log"
	"os/exec"
	"runtime"
)

const windowsApp = false

// fatal shows a message: an app started from the Dock or a menu has no terminal.
func fatal(err error) {
	t := "Tez Reader could not start.\n\n" + err.Error()
	if runtime.GOOS == "darwin" {
		_ = exec.Command("osascript", "-e", "on run a", "-e", `display alert "Tez Reader" message (item 1 of a) as critical`, "-e", "end run", t).Run()
	} else {
		_ = exec.Command("zenity", "--error", "--no-markup", "--title=Tez Reader", "--text="+t).Run()
	}
	log.Fatal(err)
}

func showFolder(dir string) {
	n := "xdg-open"
	if runtime.GOOS == "darwin" {
		n = "open"
	}
	c := exec.Command(n, dir)
	if c.Start() == nil {
		go func() { _ = c.Wait() }()
	}
}
