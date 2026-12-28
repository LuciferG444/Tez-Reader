//go:build !windows

package voice

import (
	"os/exec"
	"path/filepath"

	"github.com/ebitengine/purego"
)

// Only used for tests: releases are for Windows.
func openLibrary(dir string) (h uintptr, err error) {
	for _, n := range []string{"libonnxruntime.so", "libsherpa-onnx-c-api.so"} {
		if h, err = purego.Dlopen(filepath.Join(dir, "engine", n), purego.RTLD_NOW|purego.RTLD_GLOBAL); err != nil {
			return 0, err
		}
	}
	return h, nil
}

func hide(*exec.Cmd) {}

var enginePart = part{
	name: "engine", url: "https://registry.npmjs.org/sherpa-onnx-linux-x64/-/sherpa-onnx-linux-x64-1.13.8.tgz", size: 11089653, into: "engine",
	sha512: "6plnhjagsSeTntCgnlag86hWbs/uZE9Crms1LgOb68/1nKsIQjMd+WG519m+aPwT6TrsBOiEMzrx41t8sL5L5g==",
	keep:   map[string]bool{"libonnxruntime.so": true, "libsherpa-onnx-c-api.so": true},
}
