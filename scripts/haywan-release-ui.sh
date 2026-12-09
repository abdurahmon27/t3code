#!/usr/bin/env bash
# Personal fork: build apps/web, package it as a drop-in for the official nightly's
# apps/server/dist/client, and publish it as a GitHub release on abdurahmon27/t3code.
# Usage: scripts/haywan-release-ui.sh <release-number>   (e.g. 2 -> tag haywan-ui-2)
# Prints the fetchzip hash for ~/Developer/haywan-nix/hosts/thinkpad/home.nix.
set -euo pipefail
n="${1:?release number}"
repo="$(cd "$(dirname "$0")/.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

cd "$repo/apps/web"
GENTLE_MEM_HIGH=6G GENTLE_MEM_MAX=8G NODE_OPTIONS=--max-old-space-size=6144 gentle pnpm exec vp build
find dist -name '*.map' -delete

# Keep the nightly's icons: copy them out of the installed official app.
official=$(find /nix/store -maxdepth 1 -name '*t3-code-*-extracted' -type d | head -1)
pnpm dlx @electron/asar@3.2.4 extract "$official/resources/app.asar" "$work/official" >/dev/null
cp "$work"/official/apps/server/dist/client/*.png "$work"/official/apps/server/dist/client/*.ico dist/

tar -C dist --sort=name --owner=0 --group=0 --mtime='2026-12-08' -czf "$work/t3code-web-client.tar.gz" .
rm -rf dist
gh release create "haywan-ui-$n" "$work/t3code-web-client.tar.gz" -R abdurahmon27/t3code \
  --target haywan --title "Web UI build $n (for the pinned T3 Code nightly)" \
  --notes "Unofficial personal build, not affiliated with T3 Tools, Inc. Built apps/web client from branch haywan ($(git rev-parse --short HEAD))."
url="https://github.com/abdurahmon27/t3code/releases/download/haywan-ui-$n/t3code-web-client.tar.gz"
nix hash convert --hash-algo sha256 --to sri "$(nix-prefetch-url --unpack "$url" 2>/dev/null | tail -1)"
