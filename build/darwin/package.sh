#!/bin/sh
# Makes the .dmg from build/bin/Tez Reader.app. Run on a Mac, from the top folder.
set -e
app="build/bin/Tez Reader.app"
# Apple computers refuse code without any signature. This one names nobody.
codesign --force --deep --sign - "$app"
codesign --verify --deep --strict "$app"
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
cp -R "$app" "$tmp/"
cp LICENSE THIRD_PARTY_LICENSES.txt "$tmp/"
ln -s /Applications "$tmp/Applications"
hdiutil create -volname "Tez Reader" -srcfolder "$tmp" -ov -format UDZO build/bin/TezReader-Mac.dmg
