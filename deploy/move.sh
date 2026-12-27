#!/usr/bin/env bash
# Moves the bot from one server to another, from your own machine:
#   deploy/move.sh OLD NEW          e.g. deploy/move.sh ubuntu@203.0.113.7 root@198.51.100.9
# NEW must already have run harden.sh and install.sh. The old bot is stopped, and seen to be stopped,
# before the new one starts, because two bots on one token would fight over the same games. If the
# new one does not connect, the old one comes back. The token goes over SSH and is never printed.
set -euo pipefail
OLD="${1:?usage: move.sh OLD NEW}"; NEW="${2:?usage: move.sh OLD NEW}"
[ "$OLD" != "$NEW" ] || { echo "OLD and NEW are the same server" >&2; exit 1; }
on() { local host="$1"; shift; ssh -o ConnectTimeout=15 -o ServerAliveInterval=30 "$host" "$*"; }
state() { on "$1" 'systemctl is-active hemorook || true'; }

echo "1/4 checking both servers"
[ "$(state "$OLD")" = active ] || { echo "the bot is not running on $OLD: nothing to move" >&2; exit 1; }
[ "$(state "$NEW")" = inactive ] || { echo "$NEW must have the bot installed and stopped" >&2; exit 1; }
on "$NEW" 'test -s /opt/hemorook/config.yml && /opt/hemorook/bin/hemorook bench 8'

back() {
  trap - ERR INT TERM
  echo "FAILED: going back to $OLD" >&2
  on "$NEW" 'sudo systemctl disable --now hemorook' || true
  # Never start the old one without proof that the new one is down.
  local new_state; new_state="$(state "$NEW" || true)"
  if [ "$new_state" = inactive ] || [ "$new_state" = failed ]; then
    on "$OLD" 'sudo systemctl enable --now hemorook' && echo "$OLD is running again" >&2
  else
    echo "could not confirm that $NEW is stopped, so $OLD stays stopped. Check both by hand." >&2
  fi
  exit 1
}
trap back ERR INT TERM

echo "2/4 stopping $OLD (it finishes its current game first, up to 30 minutes)"
on "$OLD" 'sudo systemctl disable --now hemorook'
old_state="$(state "$OLD")"
case "$old_state" in inactive|failed) ;; *) echo "$OLD is still $old_state" >&2; back;; esac

echo "3/4 copying the token and starting $NEW"
# Only the token moves: threads and hash belong to each server.
# shellcheck disable=SC2016  # expands on the server
on "$OLD" 'sudo grep "^LICHESS_BOT_TOKEN=." /etc/hemorook/env' |
  on "$NEW" 'line="$(cat)"; { sudo grep -v "^LICHESS_BOT_TOKEN=" /etc/hemorook/env || true; echo "$line"; } | sudo install -m 640 -o root -g hemorook /dev/stdin /etc/hemorook/env.new && sudo mv /etc/hemorook/env.new /etc/hemorook/env'
since="$(on "$NEW" 'date +%s')"
on "$NEW" 'sudo systemctl enable --now hemorook'

echo "4/4 waiting for $NEW to connect to Lichess"
for _ in $(seq 24); do
  if on "$NEW" "sudo journalctl -u hemorook --since @$since -o cat | grep -q 'awaiting challenges'"; then
    trap - ERR INT TERM
    echo "done: the bot runs on $NEW. $OLD is stopped and disabled; keep it a few days, then wipe it."
    exit 0
  fi
  sleep 5
done
back
