# Tez Reader

Tez Reader is a fast, free and open-source EPUB reader for Windows, Mac and Linux, made for novels. It opens EPUB and PDF books, gets web novels from a link and adds their new chapters, fixes wrong names and words across a whole novel, translates with the AI tool you already use, and reads aloud offline. It also has a separate place to write your own novels.

**Download:** [Windows](https://github.com/LuciferG444/Tez-Reader/releases/latest/download/TezReader-Windows-Setup.exe) · [Mac](https://github.com/LuciferG444/Tez-Reader/releases/latest/download/TezReader-Mac.dmg) · [Linux (.deb)](https://github.com/LuciferG444/Tez-Reader/releases/latest/download/TezReader-Linux-x86_64.deb) · [Linux (.tar.gz)](https://github.com/LuciferG444/Tez-Reader/releases/latest/download/TezReader-Linux-x86_64.tar.gz). See [Install](#install) for the first start.

**Other editions:** [Tezroid](https://github.com/LuciferG444/Tezroid) for Android, and [Tez Reader - Native](https://github.com/LuciferG444/Tez-Reader--Native) for Windows without a web view.

![Reading a novel with the chapter list and notes open](docs/reading.png)

## Features

### Reading
- Opens **EPUB** and **PDF** files, and **ZIP** files that hold books. You can also drop a file on the window.
- PDF novels are turned into normal flowing text with chapters, so fonts, themes and all the tools below work on them.
- Each novel has its own page with the cover, a summary and its chapters. **Continue reading** goes to where you stopped.
- Scroll, or turn pages with one or two pages side by side.
- Three app colors (Blue, Green, Red) in five shades (Light, Sepia, Gray, Dark, Black) for the whole app, any background and text color, 14 fonts or a font file of your own, and your own text size, thickness, spacing, indent, alignment and width.
- In **full screen** the options hide while you read or write. Move the mouse to the top or scroll up, and a small bar in the top middle brings them back.
- Search inside a novel, bookmarks, notes on selected words and notes for a whole chapter.

![Two pages side by side in the dark theme](docs/pages-dark.png)

![Choosing the app color, and light or dark](docs/colors.png)

### Novels from a link
- Click **From a link** and paste the address of a novel's page. Check the title and the chapter list, choose where to start, and it becomes a book in your library. You can read while the rest comes in.
- While the app is open, it looks for **new chapters** twice a day, or when you ask, and adds them at the end. Your place, notes, edits and name fixes stay. It can also only tell you about them, or not look at all.
- It fetches only chapters that anyone can open. It respects a site's `robots.txt` and does not get around logins, paywalls or bot checks, so some sites do not work.

![Checking the chapter list of a novel from a link](docs/link.png)

### Fixing names and words
- Replace a wrong name or word everywhere in one novel, or in all novels, and see the changes before you save.
- The app lists the names it finds in a novel and points out similar spellings that may be the same person.
- Edit any paragraph by hand.
- A switch at the top goes between **Original** and your **Translated** or **Edited** text. The chapter names and the narrator follow it.

![Previewing a name change across a whole novel](docs/fix-name.png)

### Tidying up a novel
- **Update novel** completes a novel that lacks chapters, at the start, in the middle or at the end. The novel's page says which ones are missing. Give it a newer file or a link, check which chapters are new, and they go to their right place. Your reading place, notes, name fixes and translations stay, and an update from a file can be taken back.
- **Paste chapters** adds a chapter that you copied. It goes to its place by its number, and the next missing number comes by itself. You can also give one chapter other text.
- Chapters that a website made bold by mistake are shown normally. You can take all bold out of a novel, or make selected words bold or italic.
- **Refine** finds the chapters of a book that has no table of contents. You check the list, correct it and save, and each chapter then starts on a page of its own.
- Give any novel a **cover**: your own picture, one from the book, or one that AI makes from the title and summary, with the title and author on it if you like.
- Change the title, author and summary. AI can write the summary from the opening chapters.
- **Remove watermarks** takes out lines such as "read it on ..." from one novel or all novels, also when they vary a little. The app suggests lines that look like watermarks, and shows every place before anything goes.

![Choosing a cover or making one with AI](docs/cover.png)

### Translating and editing with AI
- Translate, smooth out a rough machine translation, or give your own instruction, for selected paragraphs, a chapter, a range of chapters or the whole novel.
- Remove a translation from a chapter, a range or the whole novel. Your own edits stay, and the last one you removed can be put back.
- Character names are remembered, to keep them the same from chapter to chapter.
- You choose the tool:

| Tool | What it needs |
| --- | --- |
| Claude (Claude Code), ChatGPT (Codex), Gemini (Antigravity) | The tool installed and signed in with your own account |
| Ollama, LM Studio | A model running on your computer |
| Claude, OpenAI or Gemini API | Your own API key, billed per use |
| Any chat app | Nothing. Copy the text out and paste the reply back |

### Pictures
- Select a scene, or choose a character, and an AI tool draws it. Pictures you keep show in the chapter and go into exported books.
- Save how a character looks, or let AI find it in the novel, so they look alike in every picture.
- ChatGPT (Codex) and Gemini (Antigravity) draw with your own account. OpenAI and Gemini API keys work too. For any other chat app, copy the request and paste the picture back.

### Reading aloud
- 27 natural English voices, plus Hindi, Spanish, French, Italian and Portuguese ones, that run on your computer. They need one download of about 360 MB and then work offline. Voices built into Windows and macOS work too. On Linux, reading aloud needs the natural voices.
- The narrator reads the text on the page, original or translated, and picks a voice for its language. Languages without a natural voice need a voice from Windows or macOS.
- Choose a voice for each character. Everyone else gets your default man's or woman's voice.
- The app guesses who is speaking, so it is sometimes wrong. You can correct any line.

### Library
- Reading status, star ratings, collections and notes for each novel. The three dots on a cover hold everything you can do with it.
- Every novel has its own folder in `Tez Reader Library` in your home folder, with a copy of the book and your edits, notes, bookmarks and pictures. You can move the library anywhere.
- **Export** saves a new EPUB with your edits, translations, word fixes, pictures, chapter list and summary in it.

### Be a Writer
- Your own novels, in their own library, grouped as Writing, Ideas, On hold, Finished or Dropped.
- A clean page with the usual tools: bold, italics, headings, quotes, scene breaks, footnotes, find and replace, word counts and a daily goal. **Focus** hides everything but the page.
- Each novel has a **contents page** with its cover, word counts and chapters. Open, add, rename, reorder and delete chapters there. Exported books get a contents page too.
- Everything is saved as you type. Earlier versions of each chapter are kept, and deleted chapters can be brought back.
- The AI editor suggests corrections, and you accept or reject each one. It can also tighten the text, follow your own request or give feedback.
- A page for each character, loose notes, and a name generator for many kinds of names that works offline.
- Pictures of scenes and characters, and a cover.
- **Export** saves the novel as an EPUB.

![The contents page of a novel, with its cover and chapters](docs/contents.png)

![The writing page with suggestions from the AI editor](docs/writer.png)

## Your files and privacy

- Your original book files are never changed.
- Books, notes and settings stay on your computer. Text is sent out only when you use an online AI tool, and then only the part you chose, with the names the app has collected for that novel. If you ask AI to find how a character looks, the app picks the passages that describe them and sends those. For a summary, it sends the opening chapters, about 14,000 characters.
- Novels from a link are fetched straight from their site, one page at a time. Follow the rules of the site.
- In Be a Writer, the AI editor gets the paragraphs you ask about, the novel's title and your character list.
- API keys are stored encrypted: with your Windows sign-in, with your Mac's keychain, or with the password store of your Linux desktop. A Linux system without a password store uses a file that only you can read.

## Install

Download the file for your computer. All of them are on the [Releases](https://github.com/LuciferG444/Tez-Reader/releases/latest) page.

| Computer | File |
| --- | --- |
| Windows 10 or 11 | [TezReader-Windows-Setup.exe](https://github.com/LuciferG444/Tez-Reader/releases/latest/download/TezReader-Windows-Setup.exe), or [TezReader-Windows.exe](https://github.com/LuciferG444/Tez-Reader/releases/latest/download/TezReader-Windows.exe) to run it without installing |
| Mac with macOS 13 or later, Apple or Intel | [TezReader-Mac.dmg](https://github.com/LuciferG444/Tez-Reader/releases/latest/download/TezReader-Mac.dmg) |
| Ubuntu, Debian, Mint | [TezReader-Linux-x86_64.deb](https://github.com/LuciferG444/Tez-Reader/releases/latest/download/TezReader-Linux-x86_64.deb) |
| Fedora, Arch and others | [TezReader-Linux-x86_64.tar.gz](https://github.com/LuciferG444/Tez-Reader/releases/latest/download/TezReader-Linux-x86_64.tar.gz) |

**Windows** may show "Windows protected your PC" because the app is not signed. Click **More info**, then **Run anyway**.

**Mac:** open the `.dmg` and drag Tez Reader to Applications. The first time you open it, macOS says it cannot check the app. Close that message, open **System Settings**, then **Privacy & Security**, scroll down and click **Open Anyway**. You need to do this once.

**Ubuntu, Debian, Mint:** you need Ubuntu 22.04, Debian 12, Mint 21 or later. Open the `.deb` with your software app, or run this in the folder with the file:

```
sudo apt install ./TezReader-Linux-x86_64.deb
```

**Other Linux systems:** unpack the `.tar.gz` and run `./install.sh` in its folder. It tells you if WebKitGTK 4.1 is missing. `./install.sh remove` removes the app.

For Linux on ARM, use the [.deb](https://github.com/LuciferG444/Tez-Reader/releases/latest/download/TezReader-Linux-aarch64.deb) or [.tar.gz](https://github.com/LuciferG444/Tez-Reader/releases/latest/download/TezReader-Linux-aarch64.tar.gz) for `aarch64`.

## How to use it

1. Click **Open book** and choose an EPUB, PDF or ZIP file, or click **From a link** for a novel on a website.
2. Select any words to fix them, edit the paragraph, add a note, listen from there or use AI.
3. Use the buttons at the top for chapters, search, names, notes, AI and fonts. **File**, **Settings** and **Help** are always in the top left corner. **Help** explains every feature with steps and pictures.

| Key | Action |
| --- | --- |
| `←` `→` `Space` | Turn the page |
| `Ctrl` + `←` / `→` | Previous or next chapter |
| `Ctrl` + `O` | Open a book |
| `Ctrl` + `F` | Search |
| `Ctrl` + `+` / `-` | Text size |
| `C` | Chapters |
| `H` | The novel's page |
| `B` | Bookmark this place |
| `M` | Bookmarks and notes |
| `N` | Names and words |
| `A` | AI |
| `I` | Pictures |
| `L` | Listen or pause |
| `S` / `W` | Narrator: skip or go back one paragraph |
| `O` | Switch between the original and your version |
| `F1` | All shortcuts |
| `F10` | Show the options while in full screen |
| `F11` | Full screen (`⌃⌘F` on a Mac) |
| `Esc` | Close a panel, or go back to the library |

On a Mac, use `⌘` instead of `Ctrl`.

In Be a Writer:

| Key | Action |
| --- | --- |
| `Ctrl` + `B` / `I` / `U` | Bold, italics, underline |
| `Ctrl` + `Shift` + `N` | Footnote |
| `Ctrl` + `F` | Find and replace |
| `F9` | Focus |

## Known limits

- Scanned PDFs are pictures of pages. They can be read, but translation, word fixes and the narrator need real text.
- Novels from a link were tested on stand-in websites made for testing, not yet on many real ones. A site with an unusual layout may not work.
- PDFs with complex layouts, such as columns or tables, may not convert cleanly.
- The Mac app was tested on GitHub's test Macs, where it opened a book and made speech with the natural voices. Nobody has used it on an everyday Mac yet, and the AI tools have not been tried there.
- The Linux app was tested in an automatic test window, not on a real desktop.
- The Mac app is not signed with a paid Apple certificate, so macOS warns you the first time. See [Install](#install).

## Build it yourself

You need [Go 1.27](https://go.dev/dl/). GitHub also builds the app, with the steps in `.github/workflows/build.yml`.

```
go install github.com/wailsapp/wails/v2/cmd/wails@v2.17.5
```

Windows, on Windows or Linux, with [NSIS](https://nsis.sourceforge.io/) for the installer:

```
wails build -platform windows/amd64 -nsis -skipbindings -s -trimpath -webview2 embed
```

Mac, on a Mac with the Xcode command line tools:

```
wails build -platform darwin/universal -skipbindings -s -trimpath
```

Linux, with `libgtk-3-dev`, `libwebkit2gtk-4.1-dev` and ImageMagick:

```
wails build -tags webkit2_41 -skipbindings -s -trimpath
build/linux/package.sh
```

The results are in `build/bin`.

To run the tests, or open the same app in a browser at `http://127.0.0.1:8765`:

```
go test ./...
go run ./cmd/devserver -data ./tmp-data
```

`TestSpeak` runs only when `TEZ_VOICE` is set to a folder. It downloads the voices there, about 360 MB, if they are missing.

## How the code is organized

The backend is Go. The interface is plain HTML, CSS and JavaScript, shown with [Wails](https://wails.io) in the system's own web view: WebView2 on Windows, WebKit on Mac and WebKitGTK on Linux. Files ending in `_windows.go`, `_darwin.go`, `_linux.go` and `_other.go`, and `frontend/os.js`, hold what differs between them.

| Folder | What it does |
| --- | --- |
| `epub/` | Opens books and exports edited copies |
| `pdf/` | Turns a PDF into an EPUB |
| `web/` | Gets novels and new chapters from a website |
| `rules/` | Replaces words and names |
| `ai/` | Talks to the AI tools |
| `art/` | Keeps the pictures and writes the drawing requests |
| `cast/` | Guesses who speaks each line |
| `voice/` | Downloads and runs the offline voices |
| `store/` | Keeps the library, one folder per novel |
| `write/` | Keeps the novels you write and exports them |
| `server/` | Connects the interface to everything above |
| `frontend/` | The interface |

Settings and voices are kept in `%APPDATA%\TezReader` on Windows, `~/Library/Application Support/TezReader` on a Mac and `~/.config/TezReader` on Linux.

## Contributors

- [LuciferG444](https://github.com/LuciferG444), creator and owner
- [Claude](https://github.com/claude), AI coding assistant by Anthropic

## Contact

Questions, problems or ideas: [luciferg.dev@gmail.com](mailto:luciferg.dev@gmail.com)

## License and credits

Tez Reader is released under the [MIT license](LICENSE). The libraries it uses keep their own licenses, listed in [THIRD_PARTY_LICENSES.txt](THIRD_PARTY_LICENSES.txt). The main ones:

- [Wails](https://github.com/wailsapp/wails), MIT
- [PDFium](https://pdfium.googlesource.com/pdfium/), Apache 2.0, through [go-pdfium](https://github.com/klippa-app/go-pdfium), MIT
- Typefaces, all SIL Open Font License 1.1: [Literata](https://github.com/googlefonts/literata), [Lora](https://github.com/cyrealtype/Lora-Cyrillic), [Merriweather](https://github.com/EbenSorkin/Merriweather4), [Source Serif](https://github.com/adobe-fonts/source-serif), [Open Sans](https://github.com/googlefonts/opensans), [Atkinson Hyperlegible Next](https://github.com/googlefonts/atkinson-hyperlegible-next), [OpenDyslexic](https://abbiecod.es) and [Noto Serif Devanagari](https://github.com/notofonts/devanagari)

The offline voices are not part of this repository. The app downloads them when you ask for them:

- [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) voices, Apache 2.0
- [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) speech engine, Apache 2.0. Its build includes [espeak-ng](https://github.com/espeak-ng/espeak-ng), GPL 3

The screenshots of the reader show *Moby-Dick* by Herman Melville, which is in the public domain.
