//go:build !windows

package ai

import "os/exec"

func hide(*exec.Cmd) {}

func killTree(c *exec.Cmd) error { return c.Process.Kill() }
