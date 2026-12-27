// Local preview with the same headers as deploy/Caddyfile: bun test/serve.ts [PORT]
const root = `${import.meta.dir}/../build/site`;
const caddy = await Bun.file(`${import.meta.dir}/../deploy/Caddyfile`).text();
const csp = caddy.match(/Content-Security-Policy "(.+)"/)?.[1] ?? "";
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: Number(process.argv[2] ?? 8123),
  async fetch(req) {
    const path = decodeURIComponent(new URL(req.url).pathname);
    const file = Bun.file(root + (path === "/" ? "/index.html" : path));
    if (path.includes("..") || !(await file.exists())) return new Response("not found", { status: 404 });
    return new Response(file, {
      headers: { "Content-Security-Policy": csp, "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" },
    });
  },
});
console.log(`http://127.0.0.1:${server.port}/`);
