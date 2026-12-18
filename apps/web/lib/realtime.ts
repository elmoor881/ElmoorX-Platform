"use client";

import { getToken, API_BASE } from "./api";

export type RtEvent =
  | { type: "notification"; notification: { title?: string; kind?: string; [k: string]: unknown } }
  | { type: "presence"; online: number; users: number; guests: number }
  | { type: "refresh"; topic: string }
  | { type: "account"; status: string }
  | { type: "ready"; user_id?: string | null; role?: string }
  | { type: "hello" }
  | { type: string; [k: string]: unknown };

export type RtStatus = "idle" | "connecting" | "open" | "retrying";

type EventCb = (ev: RtEvent) => void;
type StatusCb = (status: RtStatus, latency?: number) => void;

/**
 * ElmoorX realtime client.
 * - Lazy: opens the socket on first use or when the tab becomes visible.
 * - Auto-reconnect with exponential backoff + jitter (1s → 30s cap).
 * - Heartbeat ping every 25s while open (keeps Render proxies awake).
 * - Zero polling: all platform updates are pushed by the notification engine.
 */
class Realtime {
  private ws: WebSocket | null = null;
  private status: RtStatus = "idle";
  private attempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private eventCbs = new Set<EventCb>();
  private statusCbs = new Set<StatusCb>();
  private lastPongAt = 0;

  private url(): string {
    const override = process.env.NEXT_PUBLIC_RT_URL;
    if (override) return override;
    if (typeof window === "undefined") return "";
    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    return `${proto}//${window.location.host}/rt`;
  }

  onEvent(cb: EventCb): () => void {
    this.eventCbs.add(cb);
    return () => this.eventCbs.delete(cb);
  }

  onStatus(cb: StatusCb): () => void {
    this.statusCbs.add(cb);
    cb(this.status);
    return () => this.statusCbs.delete(cb);
  }

  private setStatus(s: RtStatus) {
    this.status = s;
    this.statusCbs.forEach((cb) => cb(s));
  }

  /** Lazy connect — safe to call many times. */
  connect() {
    if (typeof window === "undefined") return;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) return;

    const url = this.url();
    if (!url) return;
    this.setStatus("connecting");

    let ws: WebSocket;
    try {
      ws = new WebSocket(url);
    } catch {
      this.scheduleReconnect();
      return;
    }
    this.ws = ws;

    ws.onopen = () => {
      this.attempts = 0;
      this.setStatus("open");
      // authenticate right away (lazy: token may appear later)
      const token = getToken();
      if (token) ws.send(JSON.stringify({ type: "auth", token }));

      // heartbeat — no polling, just keepalive
      if (this.pingTimer) clearInterval(this.pingTimer);
      this.pingTimer = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: "ping", t: Date.now() }));
        }
      }, 25000);
    };

    ws.onmessage = (m) => {
      let ev: RtEvent;
      try {
        ev = JSON.parse(m.data as string);
      } catch {
        return;
      }
      if (ev.type === "pong") {
        this.lastPongAt = Date.now();
        return;
      }
      this.eventCbs.forEach((cb) => cb(ev));
    };

    ws.onclose = () => {
      if (this.pingTimer) clearInterval(this.pingTimer);
      this.pingTimer = null;
      this.ws = null;
      this.setStatus("retrying");
      this.scheduleReconnect();
    };

    ws.onerror = () => {
      try {
        ws.close();
      } catch {
        /* noop */
      }
    };
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) return;
    const base = Math.min(30000, 1000 * 2 ** Math.min(this.attempts, 5));
    const jitter = Math.random() * 700;
    this.attempts += 1;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, base + jitter);
  }

  /** Call after login to upgrade the same socket (or lazily open one). */
  authenticate() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const token = getToken();
      if (token) this.ws.send(JSON.stringify({ type: "auth", token }));
    } else {
      this.connect();
    }
  }

  /** Tab became visible again → wake lazily. */
  wake() {
    if (typeof document !== "undefined" && document.visibilityState === "visible") {
      this.connect();
    }
  }
}

export const realtime = new Realtime();

/** Boot hooks — call once from the app shell. */
export function startRealtime() {
  if (typeof window === "undefined") return;
  realtime.connect();
  document.addEventListener("visibilitychange", () => realtime.wake());
  window.addEventListener("online", () => realtime.connect());
  window.addEventListener("elmoorx:login", () => realtime.authenticate());
  window.addEventListener("elmoorx:logout", () => {
    // engine demotes unauthenticated sockets to guests automatically
    realtime.connect();
  });
}

/** Internal health endpoint for the browser (single warm ping, never polled). */
export async function warmApi() {
  try {
    await fetch(`${API_BASE}/api/health`, { cache: "no-store" });
  } catch {
    /* engine or backend may be waking up on Render free tier */
  }
}
