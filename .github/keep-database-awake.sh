#!/usr/bin/env bash
# Uses the public address and key the site already ships, so nothing secret
# lives here and a key change on the site is picked up by itself.
set -euo pipefail
host=$(grep -oE '[a-z0-9]{20}\.supabase\.co' index.html | head -n 1)
key=$(grep -oE 'sb_publishable_[A-Za-z0-9_-]+' index.html | head -n 1)
for i in 1 2 3 4 5; do
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 --retry 3 --retry-all-errors \
    -H "apikey: $key" "https://$host/rest/v1/leads?select=id&limit=1" || true)
  echo "read $i: http $code"
  [ "$code" = 200 ] || { echo "The database did not answer. Check that the Supabase project is not paused."; exit 1; }
  sleep 1
done
