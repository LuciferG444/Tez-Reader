#!/bin/sh
# Makes the .deb and .tar.gz from build/bin/TezReader. Run from the top folder.
set -e
version=$(sed -n 's/.*"productVersion": "\(.*\)".*/\1/p' wails.json)
arch=$(dpkg --print-architecture); name=$(uname -m)
out=build/bin; tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
size=$(identify -format '%w' build/appicon.png)
[ "$size" = 256 ] && cp build/appicon.png "$tmp/icon.png" || convert build/appicon.png -resize 256x256 "$tmp/icon.png"

d="$tmp/deb"
install -Dm755 $out/TezReader "$d/usr/bin/tez-reader"
install -Dm644 build/linux/tez-reader.desktop "$d/usr/share/applications/tez-reader.desktop"
install -Dm644 "$tmp/icon.png" "$d/usr/share/icons/hicolor/256x256/apps/tez-reader.png"
install -Dm644 LICENSE "$d/usr/share/doc/tez-reader/copyright"
install -Dm644 THIRD_PARTY_LICENSES.txt "$d/usr/share/doc/tez-reader/THIRD_PARTY_LICENSES.txt"
mkdir -p "$d/DEBIAN"
cat > "$d/DEBIAN/control" <<C
Package: tez-reader
Version: $version
Section: text
Priority: optional
Architecture: $arch
Installed-Size: $(du -sk "$d/usr" | cut -f1)
Depends: libc6 (>= 2.34), libgtk-3-0 | libgtk-3-0t64, libwebkit2gtk-4.1-0, gstreamer1.0-plugins-base, gstreamer1.0-plugins-good
Recommends: gnome-keyring | kwalletmanager, xdg-utils
Maintainer: LuciferG444 <luciferg.dev@gmail.com>
Homepage: https://github.com/LuciferG444/Tez-Reader
Description: Fast EPUB and PDF novel reader
 Fixes names across a whole novel, translates with your own AI tools,
 reads aloud offline and has a place to write your own novels.
C
dpkg-deb --root-owner-group -Zxz --build "$d" "$out/TezReader-Linux-$name.deb"

t="$tmp/TezReader"
mkdir "$t"
cp $out/TezReader "$t/tez-reader"; cp "$tmp/icon.png" "$t/tez-reader.png"
cp build/linux/tez-reader.desktop build/linux/install.sh LICENSE THIRD_PARTY_LICENSES.txt "$t"
chmod 755 "$t/tez-reader" "$t/install.sh"
tar -C "$tmp" --owner=0 --group=0 -czf "$out/TezReader-Linux-$name.tar.gz" TezReader
