#!/bin/bash
# First-time setup on the existing Ubuntu host. Leave all other virtual hosts intact.
set -euo pipefail
umask 022
cd -- "$(dirname -- "$0")"
host=yunyou.binnwu.top
site=/etc/nginx/sites-available/palace-walk
link=/etc/nginx/sites-enabled/palace-walk
hook=/etc/letsencrypt/renewal-hooks/deploy/palace-walk-nginx
acme=/var/www/letsencrypt
web=/srv/palace-walk/current
test "$(id -u)" -eq 0
test -s "$web/index.html"
test -s "$web/index.html.gz"
test -s "$web/version.json"
test -d "$acme/.well-known/acme-challenge"
getent ahostsv4 "$host" | awk '{print $1}' | grep -Fx 49.233.60.125 >/dev/null
for p in "$site" "$site.new" "$link" "$hook"; do
    if [[ -e "$p" || -L "$p" ]]; then echo "Already exists: $p" >&2; exit 1; fi
done
nginx -t
systemctl is-active --quiet nginx
systemctl is-active --quiet certbot.timer

probe=$(mktemp "$acme/.well-known/acme-challenge/palace-XXXXXXXXXXXX")
rollback() {
    # The paths are specific to this site and were checked absent before setup.
    rm -f -- "$probe" "$link" "$site" "$site.new" "$hook"
    nginx -t && systemctl reload nginx
}
trap rollback ERR
printf '%s' "${probe##*/}" > "$probe"
chmod 644 "$probe"
awk '{ sub(/return 308 .+;/, "return 404;"); print } /^}/ { exit }' nginx.conf > "$site"
ln -s "$site" "$link"
nginx -t
systemctl reload nginx

curl --silent --show-error --fail --retry 4 --retry-all-errors --max-time 8 \
    --resolve "$host:80:127.0.0.1" "http://$host/.well-known/acme-challenge/${probe##*/}" | cmp - "$probe"
certbot certonly --non-interactive --webroot -w "$acme" -d "$host" --cert-name "$host" \
    --key-type ecdsa --keep-until-expiring
install -o root -g root -m 644 nginx.conf "$site.new"
mv -T "$site.new" "$site"
nginx -t
systemctl reload nginx
curl --silent --show-error --fail --retry 5 --retry-all-errors --max-time 15 \
    --resolve "$host:443:127.0.0.1" "https://$host/" --compressed | cmp - "$web/index.html"
curl --silent --show-error --fail --max-time 10 --resolve "$host:443:127.0.0.1" \
    "https://$host/version.json" | cmp - "$web/version.json"
install -o root -g root -m 755 renew.sh "$hook"
trap - ERR
rm -f -- "$probe"
openssl x509 -in "/etc/letsencrypt/live/$host/fullchain.pem" -noout -subject -issuer -dates
echo "HTTPS active for $host"
