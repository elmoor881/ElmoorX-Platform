use axum::extract::{Path, Query, Request, State};
use axum::http::StatusCode;
use axum::response::Response;
use serde_json::json;

use crate::auth::need_admin;
use crate::db::{self, j_f, j_i, j_s, s, V};
use crate::routes::{body, err, json_ok};
use crate::{notify, store, St};
use std::collections::HashMap;

async fn count(st: &St, sql: &str) -> i64 {
    db::q_row(st, sql, &[]).await.ok().flatten().map(|r| j_i(&r[0])).unwrap_or(0)
}

async fn count_where(st: &St, sql: &str, params: &[V]) -> i64 {
    db::q_row(st, sql, params).await.ok().flatten().map(|r| j_i(&r[0])).unwrap_or(0)
}

pub async fn overview(State(st): State<St>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let total_users = count(&st, "SELECT COUNT(*) FROM users WHERE role = 'user'").await;
    let total_orders = count(&st, "SELECT COUNT(*) FROM orders").await;
    let pending_orders = count(&st, "SELECT COUNT(*) FROM orders WHERE status = 'pending'").await;
    let active_orders = count(&st, "SELECT COUNT(*) FROM orders WHERE status = 'in_progress'").await;
    let completed_orders = count(&st, "SELECT COUNT(*) FROM orders WHERE status = 'completed'").await;
    let total_rentals = count(&st, "SELECT COUNT(*) FROM rentals").await;
    let active_rentals = count(&st, "SELECT COUNT(*) FROM rentals WHERE status = 'active'").await;
    let revenue = count(&st, "SELECT COALESCE(SUM(-amount_egp), 0) FROM transactions WHERE amount_egp < 0").await;
    let wallet_total = count(&st, "SELECT COALESCE(SUM(balance_egp), 0) FROM users").await;
    let new_leads = count(&st, "SELECT COUNT(*) FROM leads WHERE status = 'new'").await;
    let open_messages = count(&st, "SELECT COUNT(*) FROM messages WHERE status = 'open'").await;
    let active_campaigns = count(&st, "SELECT COUNT(*) FROM campaigns WHERE status = 'active'").await;

    let (online_users, online_guests) = notify::engine_stats(&st).await;
    let engine_alive = notify::engine_health(&st).await;

    let recent_orders: Vec<serde_json::Value> = db::q_rows(
        &st,
        "SELECT o.id, o.title, o.service_name, o.price_egp, o.status, o.progress, o.created_at, u.name
         FROM orders o LEFT JOIN users u ON u.id = o.user_id
         ORDER BY o.created_at DESC LIMIT 8",
        &[],
    )
    .await
    .unwrap_or_default()
    .iter()
    .map(|r| {
        json!({
            "id": j_s(&r[0]),
            "title": j_s(&r[1]),
            "service_name": j_s(&r[2]),
            "price_egp": j_f(&r[3]),
            "status": j_s(&r[4]),
            "progress": j_i(&r[5]),
            "created_at": j_s(&r[6]),
            "user_name": j_s(&r[7]),
        })
    })
    .collect();

    let recent_tx: Vec<serde_json::Value> = db::q_rows(
        &st,
        "SELECT t.id, t.amount_egp, t.kind, t.note, t.created_at, u.name
         FROM transactions t LEFT JOIN users u ON u.id = t.user_id
         ORDER BY t.created_at DESC LIMIT 8",
        &[],
    )
    .await
    .unwrap_or_default()
    .iter()
    .map(|r| {
        json!({
            "id": j_s(&r[0]),
            "amount_egp": j_f(&r[1]),
            "kind": j_s(&r[2]),
            "note": j_s(&r[3]),
            "created_at": j_s(&r[4]),
            "user_name": j_s(&r[5]),
        })
    })
    .collect();

    json_ok(json!({
        "stats": {
            "total_users": total_users,
            "total_orders": total_orders,
            "pending_orders": pending_orders,
            "active_orders": active_orders,
            "completed_orders": completed_orders,
            "total_rentals": total_rentals,
            "active_rentals": active_rentals,
            "revenue_egp": revenue,
            "wallet_total_egp": wallet_total,
            "new_leads": new_leads,
            "open_messages": open_messages,
            "active_campaigns": active_campaigns,
        },
        "realtime": {
            "online_users": online_users,
            "online_guests": online_guests,
            "engine_alive": engine_alive,
        },
        "recent_orders": recent_orders,
        "recent_transactions": recent_tx,
    }))
}

// ------------------------------- users -------------------------------------

pub async fn list_users(State(st): State<St>, Query(q): Query<HashMap<String, String>>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let users = db::list_users(&st, &q.get("q").cloned().unwrap_or_default()).await;
    let list: Vec<serde_json::Value> = users
        .iter()
        .map(|u| {
            let mut v = db::public_user(u);
            v["password_hash"] = json!(null);
            v
        })
        .collect();
    json_ok(json!({ "users": list }))
}

#[derive(serde::Deserialize)]
pub struct StatusInput {
    pub status: String,
}

pub async fn user_status(State(st): State<St>, Path(id): Path<String>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let input: StatusInput = match body(req).await {
        Ok(v) => v,
        Err(r) => return r,
    };
    if !["active", "suspended"].contains(&input.status.as_str()) {
        return err(StatusCode::BAD_REQUEST, "حالة غير معروفة");
    }
    let _ = db::exec(&st, "UPDATE users SET status = ? WHERE id = ?", &[s(&input.status), s(&id)]).await;
    notify::publish(&st, &format!("user:{id}"), json!({"type":"account","status": input.status})).await;
    json_ok(json!({"ok": true}))
}

#[derive(serde::Deserialize)]
pub struct CreditInput {
    pub amount: f64,
    #[serde(default)]
    pub note: String,
}

pub async fn user_credit(State(st): State<St>, Path(id): Path<String>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let input: CreditInput = match body(req).await {
        Ok(v) => v,
        Err(r) => return r,
    };
    if input.amount == 0.0 || input.amount.abs() > 500000.0 {
        return err(StatusCode::BAD_REQUEST, "قيمة غير منطقية");
    }
    let note = if input.note.is_empty() {
        if input.amount > 0.0 { "إضافة رصيد من الإدارة" } else { "خصم رصيد من الإدارة" }
    } else {
        &input.note
    };
    match db::credit_user(&st, &id, input.amount, "admin_credit", note).await {
        Ok(balance) => {
            db::add_notification(&st, &id, "تحديث على محفظتك", &format!("{} ({:.0} ج.م)", note, input.amount), "wallet").await;
            notify::publish(&st, &format!("user:{id}"), json!({"type":"notification","notification":{"title":"تحديث المحفظة","kind":"wallet"}})).await;
            json_ok(json!({"ok": true, "balance_egp": balance}))
        }
        Err(e) => err(StatusCode::BAD_REQUEST, &e),
    }
}

// ------------------------------- orders ------------------------------------

pub async fn list_orders(State(st): State<St>, Query(q): Query<HashMap<String, String>>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let orders = store::all_orders(&st, &q.get("status").cloned().unwrap_or_default()).await;
    json_ok(json!({ "orders": orders }))
}

#[derive(serde::Deserialize)]
pub struct OrderUpdateInput {
    pub status: String,
    #[serde(default)]
    pub progress: i64,
    #[serde(default)]
    pub notes: String,
}

pub async fn update_order(State(st): State<St>, Path(id): Path<String>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let input: OrderUpdateInput = match body(req).await {
        Ok(v) => v,
        Err(r) => return r,
    };
    if !["pending", "in_progress", "review", "completed", "cancelled"].contains(&input.status.as_str()) {
        return err(StatusCode::BAD_REQUEST, "حالة غير معروفة");
    }
    let progress = input.progress.clamp(0, 100);
    match store::update_order(&st, &id, &input.status, progress, &input.notes).await {
        Ok(()) => {
            if let Some(o) = store::get_order(&st, &id).await {
                notify::publish(&st, &format!("user:{}", o.user_id), json!({"type":"notification","notification":{"title":"تحديث حالة طلبك","kind":"order"}})).await;
            }
            json_ok(json!({"ok": true}))
        }
        Err(e) => err(StatusCode::BAD_REQUEST, &e),
    }
}

// ------------------------------- rentals -----------------------------------

pub async fn list_rentals(State(st): State<St>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let rentals = store::all_rentals(&st).await;
    json_ok(json!({ "rentals": rentals }))
}

#[derive(serde::Deserialize)]
pub struct RentalUpdateInput {
    pub status: String,
}

pub async fn update_rental(State(st): State<St>, Path(id): Path<String>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let input: RentalUpdateInput = match body(req).await {
        Ok(v) => v,
        Err(r) => return r,
    };
    if !["pending", "active", "ended", "cancelled"].contains(&input.status.as_str()) {
        return err(StatusCode::BAD_REQUEST, "حالة غير معروفة");
    }
    match store::update_rental(&st, &id, &input.status).await {
        Ok(()) => {
            if let Some(x) = store::get_rental(&st, &id).await {
                notify::publish(&st, &format!("user:{}", x.user_id), json!({"type":"notification","notification":{"title":"تحديث عقد الإيجار","kind":"rental"}})).await;
            }
            json_ok(json!({"ok": true}))
        }
        Err(e) => err(StatusCode::BAD_REQUEST, &e),
    }
}

// ------------------------------- services ----------------------------------

pub async fn admin_list_services(State(st): State<St>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let services = store::list_services(&st, false).await;
    json_ok(json!({ "services": services }))
}

pub async fn create_service(State(st): State<St>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let input: store::ServiceInput = match body(req).await {
        Ok(v) => v,
        Err(r) => return r,
    };
    match store::upsert_service(&st, &input, None).await {
        Ok(()) => {
            notify::publish(&st, "all", json!({"type":"refresh","topic":"services"})).await;
            json_ok(json!({"ok": true}))
        }
        Err(e) => err(StatusCode::BAD_REQUEST, &e.to_string()),
    }
}

pub async fn update_service(State(st): State<St>, Path(id): Path<String>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let input: store::ServiceInput = match body(req).await {
        Ok(v) => v,
        Err(r) => return r,
    };
    match store::upsert_service(&st, &input, Some(&id)).await {
        Ok(()) => {
            notify::publish(&st, "all", json!({"type":"refresh","topic":"services"})).await;
            json_ok(json!({"ok": true}))
        }
        Err(e) => err(StatusCode::BAD_REQUEST, &e.to_string()),
    }
}

pub async fn toggle_service(State(st): State<St>, Path(id): Path<String>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    store::toggle_service(&st, &id).await;
    notify::publish(&st, "all", json!({"type":"refresh","topic":"services"})).await;
    json_ok(json!({"ok": true}))
}

// --------------------------- rent projects ---------------------------------

pub async fn admin_list_rent_projects(State(st): State<St>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let projects = store::list_rent_projects(&st, false).await;
    json_ok(json!({ "projects": projects }))
}

pub async fn create_rent_project(State(st): State<St>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let input: store::RentProjectInput = match body(req).await {
        Ok(v) => v,
        Err(r) => return r,
    };
    match store::upsert_rent_project(&st, &input, None).await {
        Ok(()) => {
            notify::publish(&st, "all", json!({"type":"refresh","topic":"projects"})).await;
            json_ok(json!({"ok": true}))
        }
        Err(e) => err(StatusCode::BAD_REQUEST, &e.to_string()),
    }
}

pub async fn update_rent_project(State(st): State<St>, Path(id): Path<String>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let input: store::RentProjectInput = match body(req).await {
        Ok(v) => v,
        Err(r) => return r,
    };
    match store::upsert_rent_project(&st, &input, Some(&id)).await {
        Ok(()) => {
            notify::publish(&st, "all", json!({"type":"refresh","topic":"projects"})).await;
            json_ok(json!({"ok": true}))
        }
        Err(e) => err(StatusCode::BAD_REQUEST, &e.to_string()),
    }
}

pub async fn toggle_rent_project(State(st): State<St>, Path(id): Path<String>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    store::toggle_rent_project(&st, &id).await;
    notify::publish(&st, "all", json!({"type":"refresh","topic":"projects"})).await;
    json_ok(json!({"ok": true}))
}

// ------------------------------- campaigns ---------------------------------

pub async fn list_campaigns(State(st): State<St>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let rows = db::q_rows(
        &st,
        "SELECT id, name, channel, budget_egp, spent_egp, status, target, impressions, clicks, leads, created_at FROM campaigns ORDER BY created_at DESC LIMIT 100",
        &[],
    )
    .await
    .unwrap_or_default();
    let campaigns: Vec<serde_json::Value> = rows
        .iter()
        .map(|r| {
            json!({
                "id": j_s(&r[0]),
                "name": j_s(&r[1]),
                "channel": j_s(&r[2]),
                "budget_egp": j_f(&r[3]),
                "spent_egp": j_f(&r[4]),
                "status": j_s(&r[5]),
                "target": j_s(&r[6]),
                "impressions": j_i(&r[7]),
                "clicks": j_i(&r[8]),
                "leads": j_i(&r[9]),
                "created_at": j_s(&r[10]),
            })
        })
        .collect();
    json_ok(json!({ "campaigns": campaigns }))
}

#[derive(serde::Deserialize)]
pub struct CampaignInput {
    pub name: String,
    pub channel: String,
    pub budget_egp: f64,
    #[serde(default)]
    pub target: String,
    #[serde(default = "default_campaign_status")]
    pub status: String,
}

fn default_campaign_status() -> String {
    "draft".into()
}

pub async fn create_campaign(State(st): State<St>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let input: CampaignInput = match body(req).await {
        Ok(v) => v,
        Err(r) => return r,
    };
    let _ = db::exec(
        &st,
        "INSERT INTO campaigns (id, name, channel, budget_egp, spent_egp, status, target, impressions, clicks, leads, created_at)
         VALUES (?, ?, ?, ?, 0, ?, ?, 0, 0, 0, ?)",
        &[s(&db::uid()), s(&input.name), s(&input.channel), V::F(input.budget_egp), s(&input.status), s(&input.target), s(&db::now())],
    )
    .await;
    json_ok(json!({"ok": true}))
}

#[derive(serde::Deserialize)]
pub struct CampaignUpdateInput {
    #[serde(default)]
    pub status: String,
    #[serde(default)]
    pub budget_egp: f64,
    #[serde(default)]
    pub spent_egp: f64,
    #[serde(default)]
    pub impressions: i64,
    #[serde(default)]
    pub clicks: i64,
    #[serde(default)]
    pub leads: i64,
}

pub async fn update_campaign(State(st): State<St>, Path(id): Path<String>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let input: CampaignUpdateInput = match body(req).await {
        Ok(v) => v,
        Err(r) => return r,
    };
    if !input.status.is_empty() {
        let _ = db::exec(&st, "UPDATE campaigns SET status = ? WHERE id = ?", &[s(&input.status), s(&id)]).await;
    }
    if input.budget_egp > 0.0 {
        let _ = db::exec(&st, "UPDATE campaigns SET budget_egp = ? WHERE id = ?", &[V::F(input.budget_egp), s(&id)]).await;
    }
    if input.spent_egp > 0.0 {
        let _ = db::exec(&st, "UPDATE campaigns SET spent_egp = ? WHERE id = ?", &[V::F(input.spent_egp), s(&id)]).await;
    }
    if input.impressions > 0 {
        let _ = db::exec(&st, "UPDATE campaigns SET impressions = ? WHERE id = ?", &[V::I(input.impressions), s(&id)]).await;
    }
    if input.clicks > 0 {
        let _ = db::exec(&st, "UPDATE campaigns SET clicks = ? WHERE id = ?", &[V::I(input.clicks), s(&id)]).await;
    }
    if input.leads > 0 {
        let _ = db::exec(&st, "UPDATE campaigns SET leads = ? WHERE id = ?", &[V::I(input.leads), s(&id)]).await;
    }
    json_ok(json!({"ok": true}))
}

// ------------------------------- leads/messages ----------------------------

pub async fn list_leads(State(st): State<St>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let rows = db::q_rows(
        &st,
        "SELECT id, name, email, phone, service, message, status, created_at FROM leads ORDER BY created_at DESC LIMIT 200",
        &[],
    )
    .await
    .unwrap_or_default();
    let leads: Vec<serde_json::Value> = rows
        .iter()
        .map(|r| {
            json!({
                "id": j_s(&r[0]),
                "name": j_s(&r[1]),
                "email": j_s(&r[2]),
                "phone": j_s(&r[3]),
                "service": j_s(&r[4]),
                "message": j_s(&r[5]),
                "status": j_s(&r[6]),
                "created_at": j_s(&r[7]),
            })
        })
        .collect();
    json_ok(json!({ "leads": leads }))
}

#[derive(serde::Deserialize)]
pub struct LeadStatusInput {
    pub status: String,
}

pub async fn update_lead(State(st): State<St>, Path(id): Path<String>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let input: LeadStatusInput = match body(req).await {
        Ok(v) => v,
        Err(r) => return r,
    };
    let _ = db::exec(&st, "UPDATE leads SET status = ? WHERE id = ?", &[s(&input.status), s(&id)]).await;
    json_ok(json!({"ok": true}))
}

pub async fn list_messages(State(st): State<St>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let rows = db::q_rows(
        &st,
        "SELECT id, name, email, subject, body, status, created_at FROM messages ORDER BY created_at DESC LIMIT 200",
        &[],
    )
    .await
    .unwrap_or_default();
    let messages: Vec<serde_json::Value> = rows
        .iter()
        .map(|r| {
            json!({
                "id": j_s(&r[0]),
                "name": j_s(&r[1]),
                "email": j_s(&r[2]),
                "subject": j_s(&r[3]),
                "body": j_s(&r[4]),
                "status": j_s(&r[5]),
                "created_at": j_s(&r[6]),
            })
        })
        .collect();
    json_ok(json!({ "messages": messages }))
}

pub async fn update_message(State(st): State<St>, Path(id): Path<String>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let input: LeadStatusInput = match body(req).await {
        Ok(v) => v,
        Err(r) => return r,
    };
    let _ = db::exec(&st, "UPDATE messages SET status = ? WHERE id = ?", &[s(&input.status), s(&id)]).await;
    json_ok(json!({"ok": true}))
}

// ------------------------------- settings ----------------------------------

pub async fn get_settings(State(st): State<St>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let settings = db::get_settings(&st).await;
    json_ok(json!({ "settings": settings }))
}

#[derive(serde::Deserialize)]
pub struct SettingsInput {
    pub settings: HashMap<String, String>,
}

pub async fn put_settings(State(st): State<St>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let input: SettingsInput = match body(req).await {
        Ok(v) => v,
        Err(r) => return r,
    };
    for (k, v) in &input.settings {
        db::set_setting(&st, k, v).await;
    }
    json_ok(json!({"ok": true}))
}

// ------------------------------- broadcast ---------------------------------

#[derive(serde::Deserialize)]
pub struct BroadcastInput {
    pub title: String,
    pub body: String,
    #[serde(default = "default_kind")]
    pub kind: String,
    #[serde(default)]
    pub target: String, // "" = all users, "user:<id>" = one user
}

fn default_kind() -> String {
    "info".into()
}

pub async fn broadcast(State(st): State<St>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let input: BroadcastInput = match body(req).await {
        Ok(v) => v,
        Err(r) => return r,
    };
    if input.title.trim().is_empty() || input.body.trim().is_empty() {
        return err(StatusCode::BAD_REQUEST, "العنوان والنص مطلوبان");
    }
    let target = input.target.trim().to_string();
    let event = json!({"type":"notification","notification":{"title": input.title, "kind": input.kind}});
    if let Some(uid) = target.strip_prefix("user:") {
        db::add_notification(&st, uid, &input.title, &input.body, &input.kind).await;
        notify::publish(&st, &format!("user:{uid}"), event).await;
        return json_ok(json!({"ok": true, "recipients": 1}));
    }
    if target == "admins" {
        db::notify_admins(&st, &input.title, &input.body, &input.kind).await;
        notify::publish(&st, "role:admin", event).await;
        return json_ok(json!({"ok": true, "recipients": db::list_admin_ids(&st).await.len()}));
    }
    // all users: one row per user (so read state works per user)
    let users = db::list_users(&st, "").await;
    for u in &users {
        db::add_notification(&st, &u.id, &input.title, &input.body, &input.kind).await;
    }
    notify::publish(&st, "all", event).await;
    json_ok(json!({"ok": true, "recipients": users.len()}))
}

pub async fn engine_stats(State(st): State<St>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let (users, guests) = notify::engine_stats(&st).await;
    json_ok(json!({
        "users": users,
        "guests": guests,
        "alive": notify::engine_health(&st).await,
    }))
}
