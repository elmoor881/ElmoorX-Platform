use serde::{Deserialize, Serialize};
use serde_json::json;
use rusqlite::Connection;
use std::sync::{Arc, Mutex};

use crate::St;

/// Runtime-selected database backend (SQLite in sandbox/Render, PostgreSQL in Docker).
#[derive(Clone)]
pub enum Db {
    /// rusqlite Connection guarded by a mutex, used inside spawn_blocking.
    Sq(Arc<Mutex<Connection>>),
    /// tokio-postgres client (its methods take &self and are async).
    Pg(Arc<tokio_postgres::Client>),
}

/// Portable bind value.
#[derive(Clone)]
pub enum V {
    S(String),
    I(i64),
    F(f64),
}

pub fn s(v: impl Into<String>) -> V {
    V::S(v.into())
}

pub fn now() -> String {
    chrono::Utc::now().to_rfc3339_opts(chrono::SecondsFormat::Secs, true)
}

pub fn uid() -> String {
    uuid::Uuid::new_v4().to_string()
}

/// Translates `?` placeholders into `$n` for postgres.
pub fn sql_for(driver: &str, sql: &str) -> String {
    if driver == "postgres" {
        let mut out = String::with_capacity(sql.len() + 16);
        let mut n = 0;
        let mut in_str = false;
        for c in sql.chars() {
            if c == '\'' {
                in_str = !in_str;
            }
            if c == '?' && !in_str {
                n += 1;
                out.push('$');
                out.push_str(&n.to_string());
            } else {
                out.push(c);
            }
        }
        out
    } else {
        sql.to_string()
    }
}

/// Uniform cell value returned by query helpers (works for both backends).
#[derive(Clone, Debug)]
pub enum J {
    S(String),
    I(i64),
    F(f64),
    N,
}

pub fn j_s(v: &J) -> String {
    match v {
        J::S(x) => x.clone(),
        J::I(x) => x.to_string(),
        J::F(x) => x.to_string(),
        J::N => String::new(),
    }
}

pub fn j_f(v: &J) -> f64 {
    match v {
        J::F(x) => *x,
        J::I(x) => *x as f64,
        J::S(x) => x.parse().unwrap_or(0.0),
        J::N => 0.0,
    }
}

pub fn j_i(v: &J) -> i64 {
    match v {
        J::I(x) => *x,
        J::F(x) => *x as i64,
        J::S(x) => x.parse().unwrap_or(0),
        J::N => 0,
    }
}

pub fn j_b(v: &J) -> bool {
    j_i(v) == 1
}

// ---------------------------------------------------------------------------
// Query helpers
// ---------------------------------------------------------------------------

async fn blocking<F, T>(f: F) -> Result<T, String>
where
    F: FnOnce() -> Result<T, String> + Send + 'static,
    T: Send + 'static,
{
    match tokio::task::spawn_blocking(f).await {
        Ok(inner) => inner,
        Err(e) => Err(format!("task error: {e}")),
    }
}

pub async fn exec(st: &St, sql: &str, params: &[V]) -> Result<u64, String> {
    let sql = sql_for(&st.driver, sql);
    match &st.db {
        Db::Sq(conn) => {
            let conn = Arc::clone(conn);
            let params = params.to_vec();
            blocking(move || {
                let conn = conn.lock().map_err(|_| "db lock poisoned")?;
                let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
                let p: Vec<rusqlite::types::Value> = params.into_iter().map(to_sq).collect();
                let n = stmt.execute(rusqlite::params_from_iter(p)).map_err(|e| e.to_string())?;
                Ok(n as u64)
            })
            .await
        }
        Db::Pg(client) => {
            let refs = to_pg(params);
            client.execute(&sql, &refs).await.map(|n| n).map_err(|e| e.to_string())
        }
    }
}

pub async fn q_rows(st: &St, sql: &str, params: &[V]) -> Result<Vec<Vec<J>>, String> {
    let sql = sql_for(&st.driver, sql);
    match &st.db {
        Db::Sq(conn) => {
            let conn = Arc::clone(conn);
            let params = params.to_vec();
            blocking(move || {
                let conn = conn.lock().map_err(|_| "db lock poisoned")?;
                let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
                let p: Vec<rusqlite::types::Value> = params.into_iter().map(to_sq).collect();
                let rows = stmt
                    .query_map(rusqlite::params_from_iter(p), sq_cells)
                    .map_err(|e| e.to_string())?;
                let mut out = Vec::new();
                for r in rows {
                    out.push(r.map_err(|e| e.to_string())?);
                }
                Ok(out)
            })
            .await
        }
        Db::Pg(client) => {
            let refs = to_pg(params);
            let rows = client.query(&sql, &refs).await.map_err(|e| e.to_string())?;
            Ok(rows.iter().map(pg_cells).collect())
        }
    }
}

pub async fn q_row(st: &St, sql: &str, params: &[V]) -> Result<Option<Vec<J>>, String> {
    Ok(q_rows(st, sql, params).await?.into_iter().next())
}

fn to_sq(v: V) -> rusqlite::types::Value {
    match v {
        V::S(x) => rusqlite::types::Value::Text(x),
        V::I(x) => rusqlite::types::Value::Integer(x),
        V::F(x) => rusqlite::types::Value::Real(x),
    }
}

fn to_pg(params: &[V]) -> Vec<&(dyn tokio_postgres::types::ToSql + Sync)> {
    params
        .iter()
        .map(|v| match v {
            V::S(x) => x as &(dyn tokio_postgres::types::ToSql + Sync),
            V::I(x) => x as &(dyn tokio_postgres::types::ToSql + Sync),
            V::F(x) => x as &(dyn tokio_postgres::types::ToSql + Sync),
        })
        .collect()
}

// ---------------------------------------------------------------------------
// Row → uniform cells
// ---------------------------------------------------------------------------

fn sq_cells(r: &rusqlite::Row) -> Result<Vec<J>, rusqlite::Error> {
    let count = r.as_ref().column_count();
    let mut out = Vec::with_capacity(count);
    for i in 0..count {
        let v = r.get_ref(i)?;
        out.push(match v {
            rusqlite::types::ValueRef::Null => J::N,
            rusqlite::types::ValueRef::Integer(x) => J::I(x),
            rusqlite::types::ValueRef::Real(x) => J::F(x),
            rusqlite::types::ValueRef::Text(t) => J::S(String::from_utf8_lossy(t).to_string()),
            rusqlite::types::ValueRef::Blob(_) => J::N,
        });
    }
    Ok(out)
}

fn pg_cells(r: &tokio_postgres::Row) -> Vec<J> {
    let mut out = Vec::with_capacity(r.columns().len());
    for i in 0..r.columns().len() {
        let j = if let Ok(x) = r.try_get::<_, i64>(i) {
            J::I(x)
        } else if let Ok(x) = r.try_get::<_, f64>(i) {
            J::F(x)
        } else if let Ok(x) = r.try_get::<_, bool>(i) {
            J::I(if x { 1 } else { 0 })
        } else if let Ok(x) = r.try_get::<_, String>(i) {
            J::S(x)
        } else if let Ok(x) = r.try_get::<_, Option<i64>>(i) {
            x.map(J::I).unwrap_or(J::N)
        } else if let Ok(x) = r.try_get::<_, Option<f64>>(i) {
            x.map(J::F).unwrap_or(J::N)
        } else if let Ok(x) = r.try_get::<_, Option<String>>(i) {
            x.map(J::S).unwrap_or(J::N)
        } else {
            J::N
        };
        out.push(j);
    }
    out
}

// ---------------------------------------------------------------------------
// Schema (portable: BIGINT/DOUBLE PRECISION/TEXT work on sqlite & postgres)
// ---------------------------------------------------------------------------

const SCHEMA: &[&str] = &[
    "CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user',
        balance_egp DOUBLE PRECISION NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'active',
        phone TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL
    )",
    "CREATE TABLE IF NOT EXISTS services (
        id TEXT PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        price_egp DOUBLE PRECISION NOT NULL DEFAULT 0,
        delivery_days BIGINT NOT NULL DEFAULT 14,
        features TEXT NOT NULL DEFAULT '[]',
        popular BIGINT NOT NULL DEFAULT 0,
        active BIGINT NOT NULL DEFAULT 1,
        sort BIGINT NOT NULL DEFAULT 0
    )",
    "CREATE TABLE IF NOT EXISTS rent_projects (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        tech TEXT NOT NULL DEFAULT '',
        monthly_price_egp DOUBLE PRECISION NOT NULL DEFAULT 0,
        deposit_egp DOUBLE PRECISION NOT NULL DEFAULT 0,
        demo_url TEXT NOT NULL DEFAULT '',
        icon TEXT NOT NULL DEFAULT 'store',
        active BIGINT NOT NULL DEFAULT 1
    )",
    "CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        service_id TEXT NOT NULL,
        service_name TEXT NOT NULL DEFAULT '',
        title TEXT NOT NULL,
        details TEXT NOT NULL DEFAULT '',
        price_egp DOUBLE PRECISION NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'pending',
        progress BIGINT NOT NULL DEFAULT 0,
        notes TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
    )",
    "CREATE TABLE IF NOT EXISTS rentals (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        project_name TEXT NOT NULL DEFAULT '',
        user_id TEXT NOT NULL,
        months BIGINT NOT NULL DEFAULT 1,
        monthly_price_egp DOUBLE PRECISION NOT NULL DEFAULT 0,
        deposit_egp DOUBLE PRECISION NOT NULL DEFAULT 0,
        total_egp DOUBLE PRECISION NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'pending',
        starts_at TEXT NOT NULL DEFAULT '',
        ends_at TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL
    )",
    "CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        amount_egp DOUBLE PRECISION NOT NULL DEFAULT 0,
        kind TEXT NOT NULL,
        note TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL
    )",
    "CREATE TABLE IF NOT EXISTS notifications (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL DEFAULT '',
        title TEXT NOT NULL,
        body TEXT NOT NULL DEFAULT '',
        kind TEXT NOT NULL DEFAULT 'info',
        read BIGINT NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
    )",
    "CREATE TABLE IF NOT EXISTS campaigns (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        channel TEXT NOT NULL DEFAULT 'facebook',
        budget_egp DOUBLE PRECISION NOT NULL DEFAULT 0,
        spent_egp DOUBLE PRECISION NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'draft',
        target TEXT NOT NULL DEFAULT '',
        impressions BIGINT NOT NULL DEFAULT 0,
        clicks BIGINT NOT NULL DEFAULT 0,
        leads BIGINT NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
    )",
    "CREATE TABLE IF NOT EXISTS leads (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL DEFAULT '',
        service TEXT NOT NULL DEFAULT '',
        message TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'new',
        created_at TEXT NOT NULL
    )",
    "CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL DEFAULT '',
        name TEXT NOT NULL,
        email TEXT NOT NULL DEFAULT '',
        subject TEXT NOT NULL DEFAULT '',
        body TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'open',
        created_at TEXT NOT NULL
    )",
    "CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL DEFAULT ''
    )",
];

pub async fn ensure_schema(st: &St) {
    for stmt in SCHEMA {
        if let Err(e) = exec(st, stmt, &[]).await {
            panic!("schema error: {e} :: {stmt}");
        }
    }
    for stmt in [
        "CREATE INDEX IF NOT EXISTS idx_orders_user ON orders (user_id)",
        "CREATE INDEX IF NOT EXISTS idx_notif_user ON notifications (user_id)",
        "CREATE INDEX IF NOT EXISTS idx_tx_user ON transactions (user_id)",
    ] {
        let _ = exec(st, stmt, &[]).await;
    }
    println!("[db] schema ready");
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

pub const DEFAULT_SETTINGS: &[(&str, &str)] = &[
    ("site_name", "ElmoorX"),
    ("tagline", "نصنع برمجياتك باحتراف عالمي وبأسعار مصرية"),
    ("hero_title", "نحوّل فكرتك إلى تطبيق أو موقع احترافي"),
    ("hero_sub", "ElmoorX شركة برمجة مصرية متخصصة في تطوير تطبيقات الموبايل وتطبيقات الويب، مع سوق لتأجير الأنظمة الجاهزة وجهاز تسويق متكامل يعمل لحساب مشروعك."),
    ("phone", "+20 100 000 0000"),
    ("whatsapp", "201000000000"),
    ("email", "hello@elmoorx.eg"),
    ("address", "القاهرة الجديدة، مصر"),
    ("announcement", "خصم 20% لأول 10 طلبات هذا الشهر — اطلب مشروعك الآن"),
    ("stat_projects", "12"),
    ("stat_clients", "40"),
    ("stat_satisfaction", "98"),
    ("stat_rentals", "30"),
];

pub async fn get_settings(st: &St) -> serde_json::Map<String, serde_json::Value> {
    let mut map = serde_json::Map::new();
    for (k, v) in DEFAULT_SETTINGS {
        map.insert(k.to_string(), json!(v));
    }
    if let Ok(rows) = q_rows(st, "SELECT key, value FROM settings", &[]).await {
        for r in rows {
            map.insert(j_s(&r[0]), json!(j_s(&r[1])));
        }
    }
    map
}

pub async fn set_setting(st: &St, key: &str, value: &str) {
    let _ = exec(st, "INSERT INTO settings (key, value) VALUES (?, ?)", &[s(key), s(value)]).await;
}

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

#[derive(Clone, Serialize, Deserialize)]
pub struct User {
    pub id: String,
    pub name: String,
    pub email: String,
    pub password_hash: String,
    pub role: String,
    pub balance_egp: f64,
    pub status: String,
    pub phone: String,
    pub created_at: String,
}

fn map_user(r: &[J]) -> User {
    User {
        id: j_s(&r[0]),
        name: j_s(&r[1]),
        email: j_s(&r[2]),
        password_hash: j_s(&r[3]),
        role: j_s(&r[4]),
        balance_egp: j_f(&r[5]),
        status: j_s(&r[6]),
        phone: j_s(&r[7]),
        created_at: j_s(&r[8]),
    }
}

const USER_COLS: &str =
    "SELECT id, name, email, password_hash, role, balance_egp, status, phone, created_at FROM users";

pub async fn get_user_by_email(st: &St, email: &str) -> Option<User> {
    let row = q_row(st, &format!("{USER_COLS} WHERE email = ?"), &[s(email)]).await.ok()??;
    Some(map_user(&row))
}

pub async fn get_user_by_id(st: &St, id: &str) -> Option<User> {
    let row = q_row(st, &format!("{USER_COLS} WHERE id = ?"), &[s(id)]).await.ok()??;
    Some(map_user(&row))
}

pub async fn create_user(st: &St, name: &str, email: &str, hash: &str, role: &str, phone: &str) -> Option<User> {
    let id = uid();
    let r = exec(
        st,
        "INSERT INTO users (id, name, email, password_hash, role, balance_egp, status, phone, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'active', ?, ?)",
        &[s(&id), s(name), s(email), s(hash), s(role), V::F(0.0), s(phone), s(&now())],
    )
    .await;
    if r.is_err() {
        return None;
    }
    // demo welcome bonus so new users can try ordering/renting
    if role == "user" {
        let _ = exec(st, "UPDATE users SET balance_egp = 500 WHERE id = ?", &[s(&id)]).await;
        let _ = exec(
            st,
            "INSERT INTO transactions (id, user_id, amount_egp, kind, note, created_at)
             VALUES (?, ?, 500, 'bonus', 'رصيد ترحيبي لاستكشاف المنصة', ?)",
            &[s(&uid()), s(&id), s(&now())],
        )
        .await;
    }
    get_user_by_id(st, &id).await
}

pub async fn list_users(st: &St, q: &str) -> Vec<User> {
    let pattern = format!("%{}%", q.to_lowercase());
    let rows = q_rows(
        st,
        &format!("{USER_COLS} WHERE LOWER(name) LIKE ? OR LOWER(email) LIKE ? ORDER BY created_at DESC LIMIT 200"),
        &[s(&pattern), s(&pattern)],
    )
    .await
    .unwrap_or_default();
    rows.iter().map(|r| map_user(r)).collect()
}

pub async fn credit_user(st: &St, id: &str, amount: f64, kind: &str, note: &str) -> Result<f64, String> {
    let u = get_user_by_id(st, id).await.ok_or("user not found")?;
    let new_balance = u.balance_egp + amount;
    exec(st, "UPDATE users SET balance_egp = ? WHERE id = ?", &[V::F(new_balance), s(id)])
        .await
        .map_err(|e| e.to_string())?;
    exec(
        st,
        "INSERT INTO transactions (id, user_id, amount_egp, kind, note, created_at)
         VALUES (?, ?, ?, ?, ?, ?)",
        &[s(&uid()), s(id), V::F(amount), s(kind), s(note), s(&now())],
    )
    .await
    .map_err(|e| e.to_string())?;
    Ok(new_balance)
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------

pub async fn add_notification(st: &St, user_id: &str, title: &str, body: &str, kind: &str) {
    let _ = exec(
        st,
        "INSERT INTO notifications (id, user_id, title, body, kind, read, created_at)
         VALUES (?, ?, ?, ?, ?, 0, ?)",
        &[s(&uid()), s(user_id), s(title), s(body), s(kind), s(&now())],
    )
    .await;
}

pub async fn notify_admins(st: &St, title: &str, body: &str, kind: &str) {
    let admins = list_admin_ids(st).await;
    for a in admins {
        add_notification(st, &a, title, body, kind).await;
    }
}

pub async fn list_admin_ids(st: &St) -> Vec<String> {
    q_rows(st, "SELECT id FROM users WHERE role = 'admin'", &[])
        .await
        .unwrap_or_default()
        .iter()
        .map(|r| j_s(&r[0]))
        .collect()
}

// ---------------------------------------------------------------------------
// JSON view helpers
// ---------------------------------------------------------------------------

pub fn public_user(u: &User) -> serde_json::Value {
    json!({
        "id": u.id, "name": u.name, "email": u.email, "role": u.role,
        "balance_egp": u.balance_egp, "status": u.status, "phone": u.phone,
        "created_at": u.created_at,
    })
}
