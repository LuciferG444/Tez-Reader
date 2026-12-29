// Tez Reader: a fast EPUB reader for Windows, Mac and Linux.
package main

import (
	"context"
	"embed"
	"io/fs"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"

	"github.com/wailsapp/wails/v2"
	"github.com/wailsapp/wails/v2/pkg/options"
	"github.com/wailsapp/wails/v2/pkg/options/assetserver"
	"github.com/wailsapp/wails/v2/pkg/options/linux"
	"github.com/wailsapp/wails/v2/pkg/options/mac"
	"github.com/wailsapp/wails/v2/pkg/options/windows"
	"github.com/wailsapp/wails/v2/pkg/runtime"

	"tezreader/server"
	"tezreader/store"
	"tezreader/voice"
)

//go:embed frontend
var assets embed.FS

//go:embed build/appicon.png
var icon []byte

type window struct{ W, H int }

func bookArg(args []string, dir string) string {
	for _, a := range args {
		if e := filepath.Ext(a); strings.EqualFold(e, ".epub") || strings.EqualFold(e, ".zip") || strings.EqualFold(e, ".pdf") {
			if !filepath.IsAbs(a) {
				a = filepath.Join(dir, a)
			}
			return a
		}
	}
	return ""
}

const instance = "tez-reader-5b1f7c0e"

func main() {
	if voice.Main() {
		return
	}
	// A second start only hands its file to the window that is already open. It
	// must not touch the library, which that window is using.
	if running() {
		_ = wails.Run(&options.App{AssetServer: &assetserver.Options{Handler: http.NotFoundHandler()}, SingleInstanceLock: &options.SingleInstanceLock{UniqueId: instance}})
		return
	}
	base, err := os.UserConfigDir()
	if err != nil {
		base = "."
	}
	dir := filepath.Join(base, "TezReader")
	ui, _ := fs.Sub(assets, "frontend")
	home, err := os.UserHomeDir()
	if err != nil {
		home = dir
	}
	s, err := server.New(dir, filepath.Join(home, "Tez Reader Library"), ui)
	if err != nil {
		fatal(err)
	}

	var ctx context.Context
	var firstMu sync.Mutex
	asked := false // the page has taken the first file
	cwd, _ := os.Getwd()
	first := bookArg(os.Args[1:], cwd)
	filter := []runtime.FileFilter{{DisplayName: "EPUB books (*.epub)", Pattern: "*.epub"}}
	readable := []runtime.FileFilter{{DisplayName: "Books (*.epub, *.pdf, *.zip)", Pattern: "*.epub;*.pdf;*.zip"}}
	s.Startup = func() (p string) {
		firstMu.Lock()
		defer firstMu.Unlock()
		p, first, asked = first, "", true
		return
	}
	s.PickOpen = func() (string, error) {
		return runtime.OpenFileDialog(ctx, runtime.OpenDialogOptions{Title: "Open a book", Filters: readable})
	}
	s.PickSave = func(name, in string) (string, error) {
		return runtime.SaveFileDialog(ctx, runtime.SaveDialogOptions{Title: "Save edited copy", DefaultDirectory: in, DefaultFilename: name, Filters: filter})
	}
	s.PickDir = func() (string, error) {
		return runtime.OpenDirectoryDialog(ctx, runtime.OpenDialogOptions{Title: "Choose where to keep the library", CanCreateDirectories: true})
	}
	s.Show = showFolder
	s.CopyAll()
	s.StartWeb(15 * time.Second)
	s.Browse = func(u string) { runtime.BrowserOpenURL(ctx, u) }
	open := func(p string) {
		if p != "" {
			runtime.EventsEmit(ctx, "open", p)
		}
	}

	// A Mac hands over a double-clicked file this way, also while the app starts.
	openMac := func(p string) {
		firstMu.Lock()
		early := !asked
		if early {
			first = p
		}
		firstMu.Unlock()
		if !early {
			runtime.WindowUnminimise(ctx)
			open(p)
		}
	}
	closing := false

	size := window{1240, 860}
	winFile := filepath.Join(dir, "window.json")
	_ = store.Load(winFile, &size)
	size.W, size.H = fit(size.W, size.H)

	err = wails.Run(&options.App{
		Title:            "Tez Reader",
		Width:            size.W,
		Height:           size.H,
		MinWidth:         minW,
		MinHeight:        minH,
		BackgroundColour: options.NewRGB(247, 248, 247),
		AssetServer:      &assetserver.Options{Handler: s},
		OnStartup: func(c context.Context) {
			ctx = c
			runtime.OnFileDrop(c, func(_, _ int, paths []string) { open(bookArg(paths, cwd)) })
		},
		OnDomReady: func(c context.Context) {
			if windowsApp || runtime.WindowIsMaximised(c) || runtime.WindowIsFullscreen(c) {
				return
			}
			l, _ := runtime.ScreenGetAll(c)
			for _, x := range l { // the title bar and the Mac's menu bar also need room
				if w, h := within(size.W, size.H, x.Size.Width, x.Size.Height-70); x.IsCurrent && (w != size.W || h != size.H) {
					runtime.WindowSetSize(c, w, h)
					runtime.WindowCenter(c)
				}
			}
		},
		OnBeforeClose: func(c context.Context) bool {
			if !runtime.WindowIsMaximised(c) && !runtime.WindowIsFullscreen(c) && !runtime.WindowIsMinimised(c) {
				w, h := runtime.WindowGetSize(c)
				_ = store.Save(winFile, window{w, h})
			}
			// WebKit drops what a page sends while it closes, so the page saves
			// first and then quits. It gets two seconds.
			if !windowsApp && !closing {
				closing = true
				runtime.EventsEmit(c, "closing")
				time.AfterFunc(2*time.Second, func() { runtime.Quit(c) })
				return true
			}
			return false
		},
		OnShutdown:               func(context.Context) { s.Stop() },
		EnableDefaultContextMenu: true, // for spelling suggestions; it shows only on text
		DragAndDrop:              &options.DragAndDrop{EnableFileDrop: true, DisableWebViewDrop: true},
		SingleInstanceLock: &options.SingleInstanceLock{
			UniqueId: instance,
			OnSecondInstanceLaunch: func(d options.SecondInstanceData) {
				runtime.WindowUnminimise(ctx)
				runtime.Show(ctx)
				open(bookArg(d.Args, d.WorkingDirectory))
			},
		},
		Mac: &mac.Options{
			OnFileOpen:                   openMac,
			DisableEscapeExitsFullscreen: true, // Escape closes panels
			About:                        &mac.AboutInfo{Title: "Tez Reader", Message: "A fast novel reader", Icon: icon},
		},
		Linux: &linux.Options{Icon: icon, ProgramName: "tez-reader", WebviewGpuPolicy: linux.WebviewGpuPolicyNever},
		Windows: &windows.Options{
			WebviewUserDataPath:  filepath.Join(dir, "webview"),
			IsZoomControlEnabled: false,
			Theme:                windows.SystemDefault,
		},
	})
	if err != nil {
		fatal(err)
	}
}
