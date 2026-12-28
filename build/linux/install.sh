#!/bin/sh
# Installs Tez Reader for the current person. "./install.sh remove" undoes it.
# Novels and settings are never touched.
set -e
cd "$(dirname "$0")"
bin="$HOME/.local/bin"; share="${XDG_DATA_HOME:-$HOME/.local/share}"
if [ "$1" = remove ]; then
  rm -f "$bin/tez-reader" "$share/applications/tez-reader.desktop" "$share/icons/hicolor/256x256/apps/tez-reader.png"
  echo "Tez Reader is removed. Your novels are still in your library folder."
  exit
fi
if ldd ./tez-reader | grep "not found"; then
  echo
  echo "The parts listed above are missing. Install WebKitGTK 4.1 first:"
  echo "  Ubuntu, Debian, Mint:  sudo apt install libwebkit2gtk-4.1-0 gstreamer1.0-plugins-good"
  echo "  Fedora:                sudo dnf install webkit2gtk4.1 gstreamer1-plugins-good"
  echo "  Arch, Manjaro:         sudo pacman -S webkit2gtk-4.1 gst-plugins-good"
  exit 1
fi
mkdir -p "$bin" "$share/applications" "$share/icons/hicolor/256x256/apps"
install -m 755 tez-reader "$bin/tez-reader"
install -m 644 tez-reader.png "$share/icons/hicolor/256x256/apps/tez-reader.png"
sed "s|^Exec=.*|Exec=\"$bin/tez-reader\" %f|" tez-reader.desktop > "$share/applications/tez-reader.desktop"
command -v update-desktop-database >/dev/null && update-desktop-database "$share/applications" || true
echo "Tez Reader is installed. Start it from your app menu."
