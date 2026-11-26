#!/usr/bin/env bash
# One-shot: add /auth/ → ms-usuarios (:8081) on an existing Library EC2.
# UserData only runs on first launch; run this via SSM/SSH after updating the stack
# template, or before deploying ms-usuarios to Library.
# Usage (on the host): sudo bash patch-nginx-auth.sh
set -Eeuo pipefail

conf="/etc/nginx/conf.d/library.conf"

if [[ ! -f "$conf" ]]; then
  echo "Nginx config not found: $conf" >&2
  exit 1
fi

if grep -qE 'location[[:space:]]+/auth/' "$conf"; then
  echo "location /auth/ already present in $conf; nothing to do."
  exit 0
fi

cat > "$conf" <<'NGINX'
server {
    listen 80 default_server;
    server_name _;

    location /auth/ {
        proxy_pass http://127.0.0.1:8081/auth/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /books {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        proxy_pass http://127.0.0.1:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
NGINX

nginx -t
systemctl reload nginx
echo "Nginx patched: /auth/ → 127.0.0.1:8081"
