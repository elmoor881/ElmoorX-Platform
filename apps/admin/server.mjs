/**
 * ElmoorX Admin unified edge server (Docker/Render).
 *
 * One origin on $PORT (Render 10000 / local 3001):
 *   /admin/*  → Next.js admin app (basePath=/admin, this container)
 *   /api/*    → Rust backend            (API_URL, default elmoorx-api.onrender.com)
 *   /rt       → notify engine WebSocket (ENGINE_URL, /rt rewritten to /ws)
 *
 * Same-origin proxying (the exact architecture of apps/web/server.mjs):
 * the admin UI never talks cross-origin, so no CORS preflight and no
 * build-time NEXT_PUBLIC_* inlining is needed on Render's Docker runtime
 * (which does not expose service env vars to `npm run build`).
 */
import http from "node:http";
import { parse } from "node:url";
import next from "next";
import httpProxy from "http-proxy";

const dev = process.env.NODE_ENV !== "production";
const port = parseInt(process.env.PORT || "3001", 10);

const BACKEND = process.env.API_URL || "https://elmoorx-api.onrender.com";
const ENGINE = process.env.ENGINE_URL || "https://elmoorx-notify.onrender.com";

const proxy = httpProxy.createProxyServer({ ws: true, xfwd: true, changeOrigin: true });
proxy.on("error", (err, req, res) => {
  console.error("[admin-edge] proxy error:", err.message);
  if (res && typeof res.writeHead === "function" && !res.headersSent) {
    res.writeHead(502, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: "الخدمة غير متاحة حالياً — جرّب بعد لحظات" }));
  } else if (res && typeof res.destroy === "function") {
    res.destroy();
  }
});

function route(url) {
  if (url === "/rt" || url.startsWith("/rt/") || url.startsWith("/rt?")) {
    return { target: ENGINE, rewrite: (u) => u.replace(/^\/rt\b/, "/ws") };
  }
  if (url === "/api" || url.startsWith("/api/") || url.startsWith("/api?")) {
    return { target: BACKEND, rewrite: null };
  }
  return null;
}

async function main() {
  const app = next({ dev, hostname: "0.0.0.0", port });
  const handle = app.getRequestHandler();
  await app.prepare();

  const server = http.createServer(async (req, res) => {
    try {
      const url = req.url || "/";
      const r = route(url);
      if (r) {
        if (r.rewrite) req.url = r.rewrite(url);
        proxy.web(req, res, { target: r.target });
        return;
      }
      await handle(req, res, parse(url, true));
    } catch (e) {
      console.error("[admin-edge] request error:", e);
      if (!res.headersSent) {
        res.writeHead(500, { "Content-Type": "text/html; charset=utf-8" });
        res.end("<h1>ElmoorX Admin</h1><p>حدث خطأ مؤقت — أعد المحاولة</p>");
      }
    }
  });

  // WebSocket upgrades: notify engine (/rt). Everything else is destroyed.
  server.on("upgrade", (req, socket, head) => {
    try {
      const url = req.url || "/";
      const r = route(url);
      if (r && r.target === ENGINE) {
        if (r.rewrite) req.url = r.rewrite(url);
        proxy.ws(req, socket, head, { target: ENGINE });
        return;
      }
      socket.destroy();
    } catch (e) {
      console.error("[admin-edge] upgrade error:", e);
      socket.destroy();
    }
  });

  server.listen(port, "0.0.0.0", () => {
    console.log(`[admin-edge] ElmoorX Admin server on http://0.0.0.0:${port} (${dev ? "dev" : "production"})`);
    console.log(`[admin-edge] api=${BACKEND} engine=${ENGINE}`);
  });
}

main().catch((e) => {
  console.error("[admin-edge] fatal:", e);
  process.exit(1);
});
