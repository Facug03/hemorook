// Local preview of build/site: bun test/serve.ts [PORT]
const root = `${import.meta.dir}/../build/site`;
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: Number(process.argv[2] ?? 8123),
  async fetch(req) {
    const path = decodeURIComponent(new URL(req.url).pathname);
    if (path.includes("..")) return new Response("not found", { status: 404 });
    let file = Bun.file(root + (path === "/" ? "/index.html" : path));
    if (!(await file.exists())) file = Bun.file(`${root + path}.html`);
    const found = await file.exists();
    return new Response(found ? file : "not found", {
      status: found ? 200 : 404,
      headers: { "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" },
    });
  },
});
console.log(`http://127.0.0.1:${server.port}/`);
