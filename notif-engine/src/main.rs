//! ElmoorX Notification Engine — realtime WebSocket hub.
//!
//! * Clients connect on `GET /ws` (same-origin proxied as `/rt` in the sandbox).
//! * The client may authenticate with `{"type":"auth","token":"<jwt>"}`;
//!   connections that do not authenticate stay registered as guests.
//! * Internal services push events with `POST /publish` (shared secret header).
//! * Presence (`online users/guests`) is broadcast every 25 seconds.
//! * No polling anywhere: everything is pushed.

use axum::extract::ws::{Message, WebSocket, WebSocketUpgrade};
use axum::extract::{Request, State};
use axum::http::{HeaderMap, StatusCode};
use axum::response::{IntoResponse, Response};
use axum::routing::{get, post};
use axum::{Json, Router};
use futures_util::{SinkExt, StreamExt};
use jsonwebtoken::{decode, Algorithm, DecodingKey, Validation};
use serde_json::{json, Value};
use std::collections::HashMap;
use std::sync::Arc;
use tokio::sync::{mpsc, RwLock};

#[derive(Clone)]
struct AppState {
    jwt_secret: Arc<String>,
}

struct Conn {
    id: String,
    user_id: Option<String>,
    role: String,
    tx: mpsc::UnboundedSender<Message>,
}

#[derive(Default)]
struct Registry {
    conns: HashMap<String, Conn>,
}

type Shared = Arc<RwLock<Registry>>;

fn bind_addr() -> String {
    if let Ok(b) = std::env::var("BIND") {
        return b;
    }
    let port = std::env::var("PORT").unwrap_or_else(|_| "4001".into());
    format!("0.0.0.0:{port}")
}

#[tokio::main]
async fn main() {
    let jwt_secret = Arc::new(
        std::env::var("JWT_SECRET").unwrap_or_else(|_| "elmoorx-dev-secret-change-me".into()),
    );
    let state = AppState { jwt_secret };
    let registry: Shared = Arc::new(RwLock::new(Registry::default()));

    // presence broadcaster — real connection counts, pushed every 25s
    {
        let reg = registry.clone();
        tokio::spawn(async move {
            let mut tick = tokio::time::interval(std::time::Duration::from_secs(25));
            loop {
                tick.tick().await;
                let users = reg.read().await.conns.values().filter(|c| c.user_id.is_some()).count() as i64;
                let guests = reg.read().await.conns.values().filter(|c| c.user_id.is_none()).count() as i64;
                let payload = json!({"type":"presence","online": users + guests, "users": users, "guests": guests});
                let text = Message::Text(payload.to_string().into());
                let mut reg_w = reg.write().await;
                for conn in reg_w.conns.values() {
                    let _ = conn.tx.send(text.clone());
                }
            }
        });
    }

    let app = Router::new()
        .route("/ws", get(ws_upgrade))
        .route("/publish", post(publish))
        .route("/stats", get(stats))
        .route("/health", get(health))
        .with_state((state, registry));

    let bind = bind_addr();
    let listener = tokio::net::TcpListener::bind(&bind).await.expect("cannot bind engine port");
    println!("[elmoorx-notif] engine serving on ws://{bind}/ws");
    axum::serve(listener, app).await.unwrap();
}

async fn health() -> Response {
    Json(json!({"ok": true, "service": "elmoorx-notif-engine"})).into_response()
}

async fn stats(State((_, registry)): State<(AppState, Shared)>) -> Response {
    let reg = registry.read().await;
    let users = reg.conns.values().filter(|c| c.user_id.is_some()).count() as i64;
    let guests = reg.conns.values().filter(|c| c.user_id.is_none()).count() as i64;
    Json(json!({"users": users, "guests": guests, "total": users + guests})).into_response()
}

async fn ws_upgrade(
    State((state, registry)): State<(AppState, Shared)>,
    ws: WebSocketUpgrade,
) -> Response {
    ws.on_upgrade(move |socket| handle_socket(socket, state, registry))
}

fn decode_jwt(secret: &str, token: &str) -> Option<(String, String)> {
    let data = decode::<Value>(
        token,
        &DecodingKey::from_secret(secret.as_bytes()),
        &Validation::new(Algorithm::HS256),
    )
    .ok()?;
    let sub = data.claims.get("sub")?.as_str()?.to_string();
    let role = data
        .claims
        .get("role")
        .and_then(|r| r.as_str())
        .unwrap_or("user")
        .to_string();
    Some((sub, role))
}

async fn handle_socket(socket: WebSocket, state: AppState, registry: Shared) {
    let (mut tx_ws, mut rx_ws) = socket.split();
    let (tx, mut rx) = mpsc::unbounded_channel::<Message>();

    let conn_id = uuid::Uuid::new_v4().to_string();

    // hello
    let _ = tx_ws.send(Message::Text(
        json!({"type":"hello","ts": now_millis()}).to_string().into(),
    ));

    // writer task: forwards queued messages into the socket
    let writer = tokio::spawn(async move {
        while let Some(msg) = rx.recv().await {
            if tx_ws.send(msg).await.is_err() {
                break;
            }
        }
    });

    // register as guest (upgraded to user as soon as a valid auth arrives)
    {
        let mut reg = registry.write().await;
        reg.conns.insert(
            conn_id.clone(),
            Conn { id: conn_id.clone(), user_id: None, role: "guest".into(), tx: tx.clone() },
        );
    }
    println!("[elmoorx-notif] connection {} opened", conn_id);

    let mut user_id: Option<String> = None;
    let mut role = "guest".to_string();
    let mut authed = false;
    let deadline = tokio::time::Instant::now() + std::time::Duration::from_secs(5);
    let mut deadline_passed = false;

    loop {
        let msg = tokio::select! {
            m = rx_ws.next() => match m {
                Some(Ok(m)) => m,
                Some(Err(_)) | None => break,
            },
            _ = tokio::time::sleep_until(deadline), if !authed && !deadline_passed => {
                // stays connected as guest — no kick, lazy auth any time later
                deadline_passed = true;
                continue;
            }
        };
        match msg {
            Message::Text(t) => {
                let v: Value = match serde_json::from_str(t.as_str()) {
                    Ok(v) => v,
                    Err(_) => continue,
                };
                match v.get("type").and_then(|x| x.as_str()).unwrap_or("") {
                    "auth" => {
                        let token = v.get("token").and_then(|x| x.as_str()).unwrap_or("");
                        if let Some((uid, r)) = decode_jwt(&state.jwt_secret, token) {
                            user_id = Some(uid);
                            role = r;
                            authed = true;
                            {
                                let mut reg = registry.write().await;
                                if let Some(conn) = reg.conns.get_mut(&conn_id) {
                                    conn.user_id = user_id.clone();
                                    conn.role = role.clone();
                                }
                            }
                            let _ = tx.send(Message::Text(
                                json!({"type":"ready","user_id": user_id, "role": role}).to_string().into(),
                            ));
                        } else {
                            let _ = tx.send(Message::Text(
                                json!({"type":"auth_error"}).to_string().into(),
                            ));
                        }
                    }
                    "ping" => {
                        let _ = tx.send(Message::Text(json!({"type":"pong"}).to_string().into()));
                    }
                    _ => {}
                }
            }
            Message::Ping(p) => {
                let _ = tx.send(Message::Pong(p));
            }
            Message::Close(_) => break,
            _ => {}
        }
    }

    // cleanup
    {
        let mut reg = registry.write().await;
        reg.conns.remove(&conn_id);
    }
    writer.abort();
    println!("[elmoorx-notif] connection {} closed (user={:?})", conn_id, user_id);
}

fn now_millis() -> u64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0)
}

async fn publish(
    State((state, registry)): State<(AppState, Shared)>,
    headers: HeaderMap,
    Json(body): Json<Value>,
) -> Response {
    let secret = headers.get("x-engine-secret").and_then(|v| v.to_str().ok()).unwrap_or("");
    if secret != state.jwt_secret.as_str() {
        return (StatusCode::UNAUTHORIZED, Json(json!({"error": "invalid engine secret"}))).into_response();
    }
    let target = body.get("target").and_then(|t| t.as_str()).unwrap_or("all").to_string();
    let payload = body.get("payload").cloned().unwrap_or(Value::Null);
    let text = Message::Text(payload.to_string().into());

    let sent = {
        let mut reg = registry.write().await;
        let mut n = 0;
        for conn in reg.conns.values() {
            let hit = if let Some(uid) = target.strip_prefix("user:") {
                conn.user_id.as_deref() == Some(uid)
            } else if target == "role:admin" {
                conn.role == "admin"
            } else if target == "users" {
                conn.user_id.is_some()
            } else {
                true // "all"
            };
            if hit && conn.tx.send(text.clone()).is_ok() {
                n += 1;
            }
        }
        n
    };
    Json(json!({"ok": true, "delivered": sent})).into_response()
}
