#!/usr/bin/env sh
set -eu
ROOT="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
tar -xzf "$ROOT/applysaathi-src.tar.gz" -C "$ROOT"
rm -f "$ROOT/applysaathi-src.tar.gz" "$ROOT/_build.sh"
