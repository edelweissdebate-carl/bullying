// Tiny local server that mimics Vercel: static files from /public + handlers in /api
const http = require("http"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 3000;
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png" };

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname.startsWith("/api/")) {
    const file = path.join(__dirname, url.pathname + ".js");
    if (!fs.existsSync(file) || url.pathname.includes("_lib")) { res.statusCode = 404; return res.end("Not found"); }
    let body = ""; for await (const c of req) body += c;
    try { req.body = body ? JSON.parse(body) : {}; } catch { req.body = {}; }
    res.status = (c) => { res.statusCode = c; return res; };
    res.json = (o) => { res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(o)); };
    return require(file)(req, res);
  }
  const p = path.join(__dirname, "public", url.pathname === "/" ? "index.html" : url.pathname);
  if (!p.startsWith(path.join(__dirname, "public")) || !fs.existsSync(p)) { res.statusCode = 404; return res.end("Not found"); }
  res.setHeader("Content-Type", types[path.extname(p)] || "application/octet-stream");
  fs.createReadStream(p).pipe(res);
}).listen(PORT, () => console.log(`Sanctuary Connect → http://localhost:${PORT}`));
