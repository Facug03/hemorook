# Publishing the site

The site is a folder of static files with relative paths, so any static host can serve it. Cloudflare is the default:
it is free for static files and keeps the site out of server moves. The bot's server is the fallback.

## Cloudflare

`wrangler.jsonc` names the project and `page/_headers` holds the security headers. From `web/`:

    bunx wrangler login     # once, in the browser
    bun run deploy          # builds, then uploads build/site

It goes live at hemorook.com: `routes` in `wrangler.jsonc` makes Cloudflare create the DNS record and the certificate.
Another domain needs its DNS on Cloudflare (the registrar can be any); for a free address instead, remove `routes` and
set `workers_dev` to true. To leave, publish `build/site` elsewhere: only `_headers`
and `wrangler.jsonc` are specific to Cloudflare, and the Caddyfile here holds the same headers.

`www.hemorook.com` redirects to it through a second, tiny Worker, published once:

    bunx wrangler deploy --config www/wrangler.jsonc

"Always Use HTTPS" is switched on by hand in the dashboard, under SSL/TLS, Edge Certificates.

Visits are counted by Cloudflare Web Analytics with automatic setup: Cloudflare adds the script while serving the
page, so it is not in this repository. `page/_headers` allows it. On another host, drop the line about it from the
footers of `page/index.html` and `page/log.html`.

## The bot's server

Ubuntu 24.04, as root. The domain's A/AAAA records must already point to the server, with ports 80 and 443 open:
Caddy gets the certificate on its own. After `deploy/harden.sh` those ports are closed; open them with
`ufw allow 80,443/tcp`.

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

## Moving the site to another server

Both servers can serve it at once, so there is no downtime and no rush.

1. A day before, lower the TTL of the domain's A and AAAA records to 300 seconds.
2. Set up the new server with steps 1 to 3. Caddy cannot get its certificate until DNS points to it, so test the files
   first: `curl -sI --resolve chess.example.org:80:NEW_IP http://chess.example.org/` should answer with a redirect.
3. Point A and AAAA to the new server. If it has no IPv6, delete the AAAA record: a stale one breaks some visitors.
4. `systemctl restart caddy` on the new server and run the `curl` of step 4. To go back, restore the old records.
5. After a day, raise the TTL again and stop Caddy on the old server.
