# Tez Reader

A fast EPUB and PDF reader for Windows with AI translation and word fixes.

- Go backend, plain HTML/CSS/JS interface, shown in the WebView2 that ships with Windows.
- `epub/` opens books lazily and exports edited copies. `rules/` replaces words and names.
  `ai/` runs the person's own AI tools. `store/` keeps the library: one folder per novel, by default in `Tez Reader Library` in the home folder.
  Settings and voices are in `%APPDATA%\TezReader`.
- `pdf/` turns a PDF into an EPUB: whole paragraphs, chapters and pictures, without page headers.
- `cast/` guesses who speaks each line. `voice/` reads aloud with Kokoro voices in a separate process.
- Original EPUB files are never modified. Edits are stored per paragraph and can be undone.

## Build

    go install github.com/wailsapp/wails/v2/cmd/wails@v2.17.5
    wails build -platform windows/amd64 -nsis -skipbindings -s -trimpath -webview2 embed

Needs Go 1.27 and NSIS. Works from Windows or Linux.

## Test

    go test ./...
    go run ./cmd/devserver -data ./tmp-data      # opens the same app at http://127.0.0.1:8765
    TEZ_VOICE=<folder with the voices> go test ./voice

## Voices

The offline voices are downloaded by the app on request and are not part of this source.

- Voices: Kokoro-82M v1.0, Apache 2.0.
- Speech engine: sherpa-onnx 1.13.8, Apache 2.0. Its build includes espeak-ng, GPL 3.

PDF files are read with PDFium (Apache 2.0) through go-pdfium (MIT), which are part of the app.
