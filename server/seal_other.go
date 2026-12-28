//go:build !windows

package server

// Only Windows builds are released; elsewhere keys rely on file permissions.
func seal(s string) (string, error)   { return s, nil }
func unseal(s string) (string, error) { return s, nil }
