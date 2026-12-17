#!/usr/bin/env sh
set -eu
ROOT="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
tar -xzf "$ROOT/applysaathi-src.tar.gz" -C "$ROOT"
# Restore the current public setup notes over the older copies in the archive.
cp "$ROOT/docs-update/README.md" "$ROOT/README.md"
cp "$ROOT/docs-update/CLOUDFLARE-PAGES-SETUP.md" "$ROOT/docs/CLOUDFLARE-PAGES-SETUP.md"
rm -rf "$ROOT/docs-update"
rm -f "$ROOT/applysaathi-src.tar.gz" "$ROOT/_build.sh"
