# Putting the site on the bot's server

Ubuntu 24.04, as root. The domain's A/AAAA records must already point to the server, with ports 80 and 443 open:
Caddy gets the certificate on its own.

1. Install Caddy from its [official repository](https://caddyserver.com/docs/install#debian-ubuntu-raspbian).
2. Give it the domain, with `systemctl edit caddy`:

       [Service]
       Environment=HEMOROOK_DOMAIN=chess.example.org

3. From your machine, after `web/build.sh`:

       rsync -rt --delete web/build/site/ root@SERVER:/srv/hemorook-web/
       scp web/deploy/Caddyfile root@SERVER:/etc/caddy/Caddyfile

   The Caddyfile replaces the default one. If Caddy already serves other sites, add the block instead.
4. On the server:

       HEMOROOK_DOMAIN=chess.example.org caddy validate --config /etc/caddy/Caddyfile
       systemctl restart caddy
       curl -sI https://chess.example.org/hemorook.wasm    # content-type: application/wasm

Later releases only need the `rsync` line. The bot's service and `/opt/hemorook` are not touched.
