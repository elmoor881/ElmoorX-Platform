/**
 * ElmoorX unified edge server (sandbox + Docker).
 *
 * One origin on port 3000:
 *   /            → Next.js user platform (this app)
 *   /admin/*     → Next.js admin panel (separate container, basePath=/admin)
 *   /api/*       → Rust backend
 *   /rt          → Rust notification engine WebSocket (upgrade, rewritten to /ws)
 *
 * Targets come from env so the same file works locally and in docker-compose.
 */
import http from "node:http";
import { parse } from "node:url";
import next from "next";
import httpProxy from "http-proxy";

const dev = process.env.NODE_ENV !== "production";
const port = parseInt(process.env.PORT || "3000", 10);

const BACKEND = process.env.BACKEND_URL || "http://127.0.0.1:4000";
const ADMIN = process.env.ADMIN_URL || "http://127.0.0.1:3100";
const ENGINE = process.env.ENGINE_URL || "http://127.0.0.1:4001";

const proxy = httpProxy.createProxyServer({ ws: true, xfwd: true, changeOrigin: true });
proxy.on("error", (err, req, res) => {
  console.error("[edge] proxy error:", err.message);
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
  if (url === "/admin" || url.startsWith("/admin/") || url.startsWith("/admin?")) {
    return { target: ADMIN, rewrite: null };
  }
  return null;
}

async function main() {
  const app = next({ dev, hostname: "0.0.0.0", port });
  const handle = app.getRequestHandler();
  await app.prepare();
  const upgradeNext = app.getUpgradeHandler();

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
      console.error("[edge] request error:", e);
      if (!res.headersSent) {
        res.writeHead(500, { "Content-Type": "text/html; charset=utf-8" });
        res.end("<h1>ElmoorX</h1><p>حدث خطأ مؤقت — أعد المحاولة</p>");
      }
    }
  });

  // WebSocket upgrades: engine (/rt) and Next.js dev HMR (/_next/*)
  server.on("upgrade", (req, socket, head) => {
    try {
      const url = req.url || "/";
      const r = route(url);
      if (r && r.target === ENGINE) {
        if (r.rewrite) req.url = r.rewrite(url);
        proxy.ws(req, socket, head, { target: ENGINE });
        return;
      }
      upgradeNext(req, socket, head);
    } catch (e) {
      console.error("[edge] upgrade error:", e);
      socket.destroy();
    }
  });

  server.listen(port, "0.0.0.0", () => {
    console.log(`[edge] ElmoorX unified server on http://0.0.0.0:${port} (${dev ? "dev" : "production"})`);
    console.log(`[edge] backend=${BACKEND} admin=${ADMIN} engine=${ENGINE}`);
  });
}

main().catch((e) => {
  console.error("[edge] fatal:", e);
  process.exit(1);
});
