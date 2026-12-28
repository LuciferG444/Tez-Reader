#!/bin/sh
# Starts the built app with a book, as a double-click would, and checks that it
# opens it and quits properly. For the build machines: it uses the home folder.
set -e
book="$PWD/pdf/testdata/novel.pdf"; lib="$HOME/Tez Reader Library"; shots="$PWD/build/shots"
mkdir -p "$shots"
up() { pgrep -f "$name" >/dev/null; }
until_ok() { n=0; until "$@"; do n=$((n + 1)); [ $n -lt 60 ] || return 1; sleep 1; done; }
gone() { ! up; }
opened() { grep -q '"opened"' "$lib/library.json" 2>/dev/null; }
if [ "$(uname)" = Darwin ]; then
  name="Tez Reader.app/Contents/MacOS/TezReader"
  open -a "$PWD/$1" "$book"
  until_ok opened; sleep 4
  screencapture -x "$shots/mac.png" || true
  # Wails answers "canceled" to this and then quits by itself.
  osascript -e 'tell application "Tez Reader" to quit' || true
else
  name="^$1"
  "$1" "$book" & until_ok opened; sleep 4
  import -window root "$shots/linux.png"
  wmctrl -c 'Tez Reader'
fi
until_ok gone || { echo "it did not quit"; exit 1; }
ls -R "$lib"
echo "The app opened the book and quit."
