#!/usr/bin/env sh
set -eu
ROOT="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
tar -xzf "$ROOT/applysaathi-src.tar.gz" -C "$ROOT"
# The deployment notes live beside the archive so the public handoff stays readable.
cp "$ROOT/docs-update/CLOUDFLARE-PAGES-SETUP.md" "$ROOT/docs/CLOUDFLARE-PAGES-SETUP.md"
rm -rf "$ROOT/docs-update"
rm -f "$ROOT/applysaathi-src.tar.gz" "$ROOT/_build.sh"
