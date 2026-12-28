package main

import (
	"strings"

	"github.com/godbus/dbus/v5"
)

const saveFirst = true

// running reports whether another Tez Reader is open. The name is the one that
// Wails takes for SingleInstanceLock.
func running() bool {
	c, err := dbus.ConnectSessionBus()
	if err != nil {
		return false
	}
	defer c.Close()
	var has bool
	n := "org.wails_app_" + strings.ReplaceAll(instance, "-", "_") + ".SingleInstance"
	return c.BusObject().Call("org.freedesktop.DBus.NameHasOwner", 0, n).Store(&has) == nil && has
}
