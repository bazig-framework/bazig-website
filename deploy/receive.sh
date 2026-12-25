#!/usr/bin/env bash
# Installed on the server as /usr/local/sbin/bazig-website-deploy. The deploy SSH key can run only this.
# Standard input is "deploy SHA256" followed by the binary, or "rollback".
set -euo pipefail

dir=/opt/bazig-website
app=$dir/bazig-app
previous=$dir/bazig-app.previous

exec 9>"$dir/.lock"
flock -w 60 9 || { echo "another deployment is running" >&2; exit 1; }

restart() {
  systemctl restart bazig-website || return 1
  for _ in {1..20}; do
    curl -fsS -o /dev/null --max-time 2 http://127.0.0.1:8377/ 2>/dev/null && return
    sleep 0.5
  done
  return 1
}

rollback() {
  [[ -f $previous ]] || { echo "no previous version to restore" >&2; return 1; }
  mv -f "$previous" "$app"
  restart || { echo "the previous version does not answer either" >&2; return 1; }
  echo "restored the previous version"
}

read -r action sum || true
case $action in
  deploy)
    new=$(mktemp "$dir/.new.XXXXXX")
    trap 'rm -f "$new"' EXIT
    head -c 100M >"$new"
    # An interrupted upload also ends the input.
    echo "$sum  $new" | sha256sum --check --status || { echo "checksum mismatch, nothing changed" >&2; exit 1; }
    chmod 755 "$new"
    [[ ! -f $app ]] || cp -pf "$app" "$previous"
    mv -f "$new" "$app"
    if ! restart; then
      echo "the new version does not answer" >&2
      rollback
      exit 1
    fi
    echo "deployed $sum"
    ;;
  rollback) rollback ;;
  *) echo "unknown action" >&2; exit 1 ;;
esac
