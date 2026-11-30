#!/bin/zsh
cd -- "$(dirname -- "$0")" || exit 1
if /usr/bin/curl -fsS http://127.0.0.1:4173/ >/dev/null 2>&1; then
  /usr/bin/open "http://localhost:4173/"
  exit 0
fi
printf 'Starting Kriti Verma portfolio at http://localhost:4173/\nKeep this window open. Press Control+C to stop.\n'
(sleep 1; /usr/bin/open "http://localhost:4173/") &
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
