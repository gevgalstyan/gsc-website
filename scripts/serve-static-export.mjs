import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "out");
const portIndex = process.argv.indexOf("--port");
const port = Number(portIndex >= 0 ? process.argv[portIndex + 1] : process.env.PORT ?? 4173);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("A valid preview port is required.");
const contentTypes = new Map([
  [".html", "text/html; charset=utf-8"], [".js", "text/javascript; charset=utf-8"], [".css", "text/css; charset=utf-8"],
  [".json", "application/json; charset=utf-8"], [".svg", "image/svg+xml"], [".png", "image/png"], [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"], [".webp", "image/webp"], [".avif", "image/avif"], [".woff2", "font/woff2"], [".ico", "image/x-icon"],
]);

createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") { response.writeHead(405, { Allow: "GET, HEAD" }).end(); return; }
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname); }
  catch { response.writeHead(400).end(); return; }
  const relative = pathname.replace(/^\/+/, "");
  let target = path.resolve(root, relative);
  if (target !== root && !target.startsWith(root + path.sep)) { response.writeHead(403).end(); return; }
  try {
    let info = await stat(target);
    if (info.isDirectory()) { target = path.join(target, "index.html"); info = await stat(target); }
    if (!info.isFile()) throw new Error("Not a file");
  } catch {
    response.writeHead(404, { "Cache-Control": "no-store" }).end("Not found"); return;
  }
  response.writeHead(200, { "Content-Type": contentTypes.get(path.extname(target).toLowerCase()) ?? "application/octet-stream", "Content-Length": (await stat(target)).size, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  if (request.method === "HEAD") { response.end(); return; }
  try { response.end(await readFile(target)); }
  catch { response.destroy(); }
}).listen(port, "127.0.0.1", () => console.log(`Static preview listening at http://127.0.0.1:${port}`));
