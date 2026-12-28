package main

import (
	"os"
	"path/filepath"
	"syscall"
)

// Holding up a quit would also stop the person from logging out or shutting
// down. The page saves sooner on a Mac instead.
const saveFirst = false

// running reports whether another Tez Reader is open. The file is the one that
// Wails locks for SingleInstanceLock.
func running() bool {
	f, err := os.OpenFile(filepath.Join(os.TempDir(), instance+".lock"), os.O_WRONLY|os.O_CREATE, 0o600)
	if err != nil {
		return false
	}
	defer f.Close() // also gives the lock back
	return syscall.Flock(int(f.Fd()), syscall.LOCK_EX|syscall.LOCK_NB) == syscall.EWOULDBLOCK
}
