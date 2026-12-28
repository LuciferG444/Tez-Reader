//go:build !windows

package main

import "log"

func fatal(err error) { log.Fatal(err) }

func showFolder(string) {}

func running() bool { return false }
