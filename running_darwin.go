package main

import (
	"os"
	"path/filepath"
	"syscall"
)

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
