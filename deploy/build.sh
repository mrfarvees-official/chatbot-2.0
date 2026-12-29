#!/usr/bin/env bash
set -euo pipefail

root=/home/ubuntu/apps/chatbot-2.0
app=chatbot-2.0
port=3104
[[ "$PWD" == "$root"/releases/* ]]

if [[ -f "$root/.env" ]]; then
  ln -s "$root/.env" .env
fi
npm ci --include=dev
npm run build

start_app() {
  pm2 start "$1/node_modules/next/dist/bin/next" --name "$app" --cwd "$1" -- start --hostname 127.0.0.1 --port "$port"
}

previous=$(readlink "$root/current" || true)
if pm2 describe "$app" >/dev/null; then
  [[ "$previous" == "$root"/releases/* ]]
  pm2 delete "$app"
fi

if start_app "$PWD" &&
  curl -fsS --retry 10 --retry-connrefused --retry-delay 2 --max-time 5 "http://127.0.0.1:$port/" >/dev/null &&
  bash deploy/nginx.sh; then
  ln -sfn "$PWD" "$root/current"
  pm2 save
else
  pm2 delete "$app" || true
  if [[ -n "$previous" ]]; then
    start_app "$previous"
  fi
  exit 1
fi
