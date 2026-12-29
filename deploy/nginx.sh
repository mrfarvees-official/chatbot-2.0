#!/usr/bin/env bash
set -euo pipefail

host=chatbot.farvees.xyz
site=/etc/nginx/sites-available/$host
enabled=/etc/nginx/sites-enabled/$host
config=deploy/chatbot.conf

if [[ -L "$enabled" ]]; then
  [[ "$(readlink "$enabled")" == "$site" ]] || exit 1
elif [[ -e "$enabled" ]]; then
  echo "Unexpected Nginx site file: $enabled" >&2
  exit 1
fi
[[ ! -L "$site" ]]

check_site() {
  curl --resolve "$host:443:127.0.0.1" --max-time 10 -fsS "https://$host/" >/dev/null
}

if [[ -L "$enabled" ]] && cmp -s "$config" "$site"; then
  sudo -n nginx -t
  check_site
  exit 0
fi

backup=$(mktemp -d)
if [[ -f "$site" ]]; then
  cp "$site" "$backup/original"
fi

rollback() {
  if [[ -f "$backup/linked" ]]; then
    sudo -n unlink "$enabled"
  fi
  if [[ -f "$backup/original" ]]; then
    sudo -n install -m 644 "$backup/original" "$site"
  else
    sudo -n rm -f "$site"
  fi
  sudo -n nginx -t && sudo -n systemctl reload nginx
}

trap 'rm -f "$backup/original" "$backup/linked"; rmdir "$backup"' EXIT
trap rollback ERR
sudo -n install -m 644 "$config" "$site"
if [[ ! -L "$enabled" ]]; then
  sudo -n ln -s "$site" "$enabled"
  touch "$backup/linked"
fi
sudo -n nginx -t
sudo -n systemctl reload nginx
check_site
trap - ERR
