"use client";

import { getToken, API_BASE } from "./api";

export type RtEvent = { type: string; [k: string]: unknown };
export type RtStatus = "idle" | "connecting" | "open" | "retrying";

type EventCb = (ev: RtEvent) => void;
type StatusCb = (s: RtStatus) => void;

class Realtime {
  private ws: WebSocket | null = null;
  private status: RtStatus = "idle";
  private attempts = 0;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private eventCbs = new Set<EventCb>();
  private statusCbs = new Set<StatusCb>();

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
      const token = getToken();
      if (token) ws.send(JSON.stringify({ type: "auth", token }));
      if (this.pingTimer) clearInterval(this.pingTimer);
      this.pingTimer = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: "ping" }));
      }, 25000);
    };
    ws.onmessage = (m) => {
      try {
        const ev = JSON.parse(m.data as string);
        this.eventCbs.forEach((cb) => cb(ev));
      } catch {
        /* ignore */
      }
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
    if (this.timer) return;
    const base = Math.min(30000, 1000 * 2 ** Math.min(this.attempts, 5));
    this.attempts += 1;
    this.timer = setTimeout(() => {
      this.timer = null;
      this.connect();
    }, base + Math.random() * 600);
  }

  authenticate() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const token = getToken();
      if (token) this.ws.send(JSON.stringify({ type: "auth", token }));
    } else {
      this.connect();
    }
  }
}

export const realtime = new Realtime();

export function startRealtime() {
  if (typeof window === "undefined") return;
  realtime.connect();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") realtime.connect();
  });
  window.addEventListener("online", () => realtime.connect());
  window.addEventListener("elmoorx:login", () => realtime.authenticate());
}

export async function warmApi() {
  try {
    await fetch(`${API_BASE}/api/health`, { cache: "no-store" });
  } catch {
    /* backend may be waking */
  }
}
