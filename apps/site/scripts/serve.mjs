// Serves the static export (out/) the way infra/site/default.conf.template does, for local checks and Playwright
// runs without building the image: clean URLs ($uri, $uri.html, $uri/index.html), 404.html with status 404, a
// trailing slash redirected away, and /api/contact and /api/hit forwarded to FieldOps Web when E2E_WEB_URL is set.
//   node scripts/serve.mjs [port]      (default 3300)
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../out");
const port = Number(process.argv[2] ?? process.env.PORT ?? 3300);
const web = process.env.E2E_WEB_URL;
const API = { "/api/contact": "/api/site/inquiries", "/api/hit": "/api/site/hits" };
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "text/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
};

function file(p) {
  const f = path.join(root, p);
  return f.startsWith(root) && existsSync(f) && statSync(f).isFile() ? f : null;
}

function send(res, status, f) {
  res.writeHead(status, { "content-type": TYPES[path.extname(f)] ?? "application/octet-stream" });
  createReadStream(f).pipe(res);
}

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  const target = API[url.pathname];
  if (target) {
    if (!web || req.method !== "POST") return res.writeHead(web ? 403 : 502).end();
    const body = await new Promise((resolve) => {
      const chunks = [];
      req.on("data", (c) => chunks.push(c)).on("end", () => resolve(Buffer.concat(chunks)));
    });
    const r = await fetch(new URL(target, web), {
      method: "POST",
      body,
      redirect: "manual",
      headers: {
        "content-type": req.headers["content-type"] ?? "",
        "user-agent": req.headers["user-agent"] ?? "",
        // Like the site's nginx, which passes on the address the host's proxy set; tests set it per visitor.
        "x-real-ip": req.headers["x-real-ip"] ?? "127.0.0.1",
        "x-forwarded-host": req.headers.host ?? "",
      },
    });
    const headers = {};
    for (const h of ["content-type", "location", "retry-after"])
      if (r.headers.get(h)) headers[h] = r.headers.get(h);
    return res.writeHead(r.status, headers).end(Buffer.from(await r.arrayBuffer()));
  }
  if (url.pathname.startsWith("/api/")) return send(res, 404, path.join(root, "404.html"));
  if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
    return res.writeHead(301, { location: url.pathname.slice(0, -1) + url.search }).end();
  }
  const p = decodeURIComponent(url.pathname);
  const found = file(p) ?? file(`${p}.html`) ?? file(path.join(p, "index.html"));
  if (found) return send(res, 200, found);
  send(res, 404, path.join(root, "404.html"));
}).listen(port, "127.0.0.1", () => console.log(`serving out/ on http://127.0.0.1:${port}`));
