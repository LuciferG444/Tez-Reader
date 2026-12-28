package ai

import (
	"os/exec"
	"strconv"
	"syscall"
)

func hide(c *exec.Cmd) {
	c.SysProcAttr = &syscall.SysProcAttr{HideWindow: true, CreationFlags: 0x08000000} // CREATE_NO_WINDOW
}

// killTree also ends the child that an npm .cmd launcher starts.
func killTree(c *exec.Cmd) error {
	k := exec.Command("taskkill", "/T", "/F", "/PID", strconv.Itoa(c.Process.Pid))
	hide(k)
	if k.Run() != nil {
		return c.Process.Kill()
	}
	return nil
}
