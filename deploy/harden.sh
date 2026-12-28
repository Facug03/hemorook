#!/usr/bin/env bash
# Baseline security for a fresh Ubuntu 24.04 server. Run as root; running it again is harmless.
#   sudo deploy/harden.sh
# The order matters: the firewall lets SSH in before it goes up, and passwords are only turned off
# once an account that can become root has a key. Keep this session open and test a second login.
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "run as root" >&2; exit 1; }
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get install -yq ufw unattended-upgrades

# Automatic security updates. Ubuntu does not reboot on its own; see the README.
printf 'APT::Periodic::Update-Package-Lists "1";\nAPT::Periodic::Unattended-Upgrade "1";\n' > /etc/apt/apt.conf.d/20auto-upgrades

# Firewall: SSH only, on whichever port sshd really uses. The bot needs no open port.
mkdir -p /run/sshd
ports="$(sshd -T | awk '$1 == "port" { print $2 }')"
[ -n "$ports" ] || { echo "could not read the SSH port; firewall left alone" >&2; exit 1; }
for port in $ports; do ufw allow "$port/tcp" comment ssh; done
ufw default deny incoming
ufw default allow outgoing
ufw --force enable
systemctl enable -q --now ufw unattended-upgrades   # some providers' images ship them switched off

# SSH by key only.
has_key() { grep -qsE '^[^#]*(ssh-|ecdsa-|sk-)' "$1/.ssh/authorized_keys"; }
ready=""
if has_key /root; then ready=root; fi
for user in $(getent group sudo | cut -d: -f4 | tr ',' ' '); do
  if has_key "$(getent passwd "$user" | cut -d: -f6)"; then ready="$ready $user"; fi
done
if [ -z "$ready" ]; then
  echo "NO SSH KEY FOUND for root or a sudo user: password login stays on." >&2
  echo "Add one with ssh-copy-id and run this again." >&2
  exit 1
fi
conf=/etc/ssh/sshd_config.d/00-hemorook.conf   # sshd keeps the first value it reads, so this wins
printf 'PasswordAuthentication no\nKbdInteractiveAuthentication no\nPermitRootLogin prohibit-password\n' > "$conf"
if ! sshd -t; then rm -f "$conf"; echo "sshd rejected the settings; undone" >&2; exit 1; fi
systemctl reload-or-restart ssh
sshd -T | grep -E '^(passwordauthentication|permitrootlogin) '
echo "keys only, for: $ready. Open a second SSH session now, before closing this one."
