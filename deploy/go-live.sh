#!/usr/bin/env bash
# Puts the new website on https://sasapartyhall.com and sends /test to it.
# Run it on the server, in the project folder:   bash deploy/go-live.sh
# It also sets up nginx the first time, and again when the rules in nginx_go_live.py change.
# The old website's files are never touched. To go back:   bash deploy/go-live.sh undo
set -euo pipefail
cd "$(dirname "$0")/.."

DOMAIN=sasapartyhall.com
SITE=/var/www/sasa-new
BACKUPS=/root/sasa-backups

say() { printf '\n%s\n' "$*"; }
stop() { printf '\nSTOPPED: %s\n' "$*" >&2; exit 1; }

[ "$(id -u)" = 0 ] || stop "please sign in as root, or run: sudo bash deploy/go-live.sh"
for tool in nginx python3 curl; do command -v "$tool" >/dev/null || stop "$tool is not installed here"; done

if [ "${1:-}" = undo ]; then
  [ -f "$BACKUPS/first/path" ] || stop "there is no backup in $BACKUPS/first"
  cp "$BACKUPS/first/settings.conf" "$(cat "$BACKUPS/first/path")"
  nginx -t && systemctl reload nginx || stop "nginx did not accept the old settings"
  say "The old website is back at https://$DOMAIN"
  exit 0
fi

command -v npm >/dev/null || stop "npm is not installed here"

# ---- Build ----
[ -f .env ] || cp .env.example .env
say "Building the website..."
npm ci --include=dev --no-audit --no-fund
npm run build
SITE_BASE=/admin/ SITE_OUT=dist-test/admin npm run build:admin
[ -f dist/index.html ] && [ -f dist/about.html ] && [ -f dist/404.html ] || stop "the website was not built completely; nothing was changed"
[ -f dist-test/admin/index.html ] || stop "the admin was not built; nothing was changed"

# ---- Copy. Older files stay, so a page someone has open keeps working ----
mkdir -p "$SITE/main" "$SITE/admin"
cp -r dist/. "$SITE/main/"
cp -r dist-test/admin/. "$SITE/admin/"
chmod -R a+rX "$SITE/main" "$SITE/admin"

# ---- nginx settings, only when something in them changes ----
nginx -t 2>/dev/null || stop "nginx already reports a problem. Run: nginx -t"
# The files nginx itself says it uses, wherever they are. They are often links
# (sites-enabled -> sites-available), so the real file is the one to change
settings=$(nginx -T 2>/dev/null | sed -n 's/^# configuration file \(.*\):$/\1/p' | while read -r f; do
  if grep -qs "$DOMAIN" "$f"; then readlink -f "$f"; fi
done | sort -u)
[ -n "$settings" ] || stop "nginx has no settings that mention $DOMAIN"
changed=
while read -r file; do
  say "Looking at $file"
  draft=$(mktemp)
  cp "$file" "$draft"
  code=0
  python3 deploy/nginx_go_live.py "$draft" || code=$?
  case $code in
    0) changed=$file; break ;;
    3) rm -f "$draft" ;;
    4) rm -f "$draft"; changed=already; break ;;
    *) rm -f "$draft"; stop "the settings in $file could not be changed; nothing was changed" ;;
  esac
done <<< "$settings"
[ -n "$changed" ] || stop "no https settings for $DOMAIN in: $settings"

live() { curl -fsS -m 15 --resolve "$DOMAIN:443:127.0.0.1" "https://$DOMAIN$1"; }

if [ "$changed" != already ]; then
  # Outside the nginx folder, or nginx would read it as a second website
  backup="$BACKUPS/$(date +%Y%m%d-%H%M%S)"
  mkdir -p "$backup"
  cp "$changed" "$backup/settings.conf"
  echo "$changed" > "$backup/path"
  restore() {
    cp "$backup/settings.conf" "$changed"
    nginx -t 2>/dev/null && systemctl reload nginx
    stop "$1. The settings are back as they were."
  }
  cat "$draft" > "$changed"
  rm -f "$draft"
  if ! nginx -t; then
    say "The rules in your settings file:"
    grep -nE '^[[:space:]]*(server|location|include|root|return)' "$backup/settings.conf" || true
    restore "nginx did not accept the new settings"
  fi
  systemctl reload nginx || restore "nginx did not reload"
  sleep 2
  for page in / /about /admin/; do
    live "$page" > /dev/null || restore "$page did not open"
  done
  home=$(live /) && [[ $home == *sasa-intro* ]] || restore "the main address did not show the new website"
  # "undo" goes back to the settings from before the very first time
  [ -d "$BACKUPS/first" ] || cp -r "$backup" "$BACKUPS/first"
fi

say "Done. The new website is at https://$DOMAIN and /test leads to it."
