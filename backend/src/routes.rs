use axum::extract::{FromRequest, Request, State};
use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use axum::Json;
use serde::de::DeserializeOwned;
use serde_json::json;

use crate::auth::need_user;
use crate::db::{self, s, V};
use crate::{notify, store, St};

pub fn json_ok(v: serde_json::Value) -> Response {
    Json(v).into_response()
}

pub fn err(code: StatusCode, msg: &str) -> Response {
    (code, Json(json!({"error": msg}))).into_response()
}

pub async fn body<T: DeserializeOwned>(req: Request) -> Result<T, Response> {
    Json::<T>::from_request(req, &())
        .await
        .map(|j| j.0)
        .map_err(|_| err(StatusCode::BAD_REQUEST, "بيانات الطلب غير صالحة"))
}

// ---------------------------------------------------------------------------
// Public endpoints
// ---------------------------------------------------------------------------

pub async fn health(State(st): State<St>) -> Response {
    json_ok(json!({
        "ok": true,
        "service": "elmoorx-backend",
        "db": st.driver,
        "engine": st.engine_url,
        "time": db::now(),
    }))
}

pub async fn site_settings(State(st): State<St>) -> Response {
    let settings = db::get_settings(&st).await;
    json_ok(json!({ "settings": settings }))
}

pub async fn list_services(State(st): State<St>) -> Response {
    let services = store::list_services(&st, true).await;
    json_ok(json!({ "services": services }))
}

pub async fn list_rent_projects(State(st): State<St>) -> Response {
    let projects = store::list_rent_projects(&st, true).await;
    json_ok(json!({ "projects": projects }))
}

#[derive(serde::Deserialize)]
pub struct LeadInput {
    pub name: String,
    #[serde(default)]
    pub email: String,
    #[serde(default)]
    pub phone: String,
    #[serde(default)]
    pub service: String,
    #[serde(default)]
    pub message: String,
}

pub async fn submit_lead(State(st): State<St>, req: Request) -> Response {
    let input: LeadInput = match body(req).await {
        Ok(v) => v,
        Err(r) => return r,
    };
    if input.name.trim().is_empty() {
        return err(StatusCode::BAD_REQUEST, "الاسم مطلوب");
    }
    let _ = db::exec(
        &st,
        "INSERT INTO leads (id, name, email, phone, service, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?, 'new', ?)",
        &[s(&db::uid()), s(&input.name), s(&input.email), s(&input.phone), s(&input.service), s(&input.message), s(&db::now())],
    )
    .await;
    db::notify_admins(&st, "عميل محتمل جديد", &format!("{} مهتم بخدمة: {}", input.name, input.service), "info").await;
    notify::publish(&st, "role:admin", json!({"type":"refresh","topic":"leads"})).await;
    json_ok(json!({"ok": true, "message": "تم استلام طلبك، سيتواصل معك فريق ElmoorX خلال 24 ساعة"}))
}

#[derive(serde::Deserialize)]
pub struct ContactInput {
    pub name: String,
    #[serde(default)]
    pub email: String,
    #[serde(default)]
    pub subject: String,
    #[serde(default)]
    pub body: String,
}

pub async fn submit_contact(State(st): State<St>, req: Request) -> Response {
    let input: ContactInput = match body(req).await {
        Ok(v) => v,
        Err(r) => return r,
    };
    if input.name.trim().is_empty() || input.body.trim().is_empty() {
        return err(StatusCode::BAD_REQUEST, "الاسم والرسالة مطلوبان");
    }
    let _ = db::exec(
        &st,
        "INSERT INTO messages (id, user_id, name, email, subject, body, status, created_at) VALUES (?, '', ?, ?, ?, ?, 'open', ?)",
        &[s(&db::uid()), s(&input.name), s(&input.email), s(&input.subject), s(&input.body), s(&db::now())],
    )
    .await;
    db::notify_admins(&st, "رسالة جديدة من الموقع", &format!("من {}: {}", input.name, input.subject), "info").await;
    json_ok(json!({"ok": true, "message": "وصلتنا رسالتك، شكراً لتواصلك مع ElmoorX"}))
}

// ---------------------------------------------------------------------------
// User endpoints
// ---------------------------------------------------------------------------

pub async fn me(State(st): State<St>, req: Request) -> Response {
    let user = match need_user(&req) {
        Ok(u) => u,
        Err(r) => return r,
    };
    match db::get_user_by_id(&st, &user.id).await {
        Some(u) => json_ok(json!({"user": db::public_user(&u)})),
        None => err(StatusCode::NOT_FOUND, "المستخدم غير موجود"),
    }
}

#[derive(serde::Deserialize)]
pub struct ProfileInput {
    pub name: String,
    #[serde(default)]
    pub phone: String,
}

pub async fn update_profile(State(st): State<St>, req: Request) -> Response {
    let user = match need_user(&req) {
        Ok(u) => u,
        Err(r) => return r,
    };
    let input: ProfileInput = match body(req).await {
        Ok(v) => v,
        Err(r) => return r,
    };
    if input.name.trim().len() < 2 {
        return err(StatusCode::BAD_REQUEST, "الاسم قصير جداً");
    }
    let _ = db::exec(&st, "UPDATE users SET name = ?, phone = ? WHERE id = ?", &[s(&input.name), s(&input.phone), s(&user.id)]).await;
    match db::get_user_by_id(&st, &user.id).await {
        Some(u) => json_ok(json!({"user": db::public_user(&u)})),
        None => err(StatusCode::NOT_FOUND, "المستخدم غير موجود"),
    }
}

pub async fn my_orders(State(st): State<St>, req: Request) -> Response {
    let user = match need_user(&req) {
        Ok(u) => u,
        Err(r) => return r,
    };
    let orders = store::my_orders(&st, &user.id).await;
    json_ok(json!({ "orders": orders }))
}

#[derive(serde::Deserialize)]
pub struct PasswordInput {
    pub old_password: String,
    pub new_password: String,
}

/// PUT /api/me/password — rotate the signed-in user's password.
/// Verifies the current password first, stores a fresh bcrypt hash.
pub async fn update_password(State(st): State<St>, req: Request) -> Response {
    let user = match need_user(&req) {
        Ok(u) => u,
        Err(r) => return r,
    };
    let input: PasswordInput = match body(req).await {
        Ok(v) => v,
        Err(r) => return r,
    };
    if input.new_password.len() < 8 {
        return err(StatusCode::BAD_REQUEST, "كلمة المرور الجديدة قصيرة — 8 أحرف على الأقل");
    }
    let current = match db::get_user_by_id(&st, &user.id).await {
        Some(u) => u,
        None => return err(StatusCode::NOT_FOUND, "المستخدم غير موجود"),
    };
    match bcrypt::verify(&input.old_password, &current.password_hash) {
        Ok(true) => {}
        Ok(false) => return err(StatusCode::UNAUTHORIZED, "كلمة المرور الحالية غير صحيحة"),
        Err(_) => return err(StatusCode::INTERNAL_SERVER_ERROR, "تعذر التحقق من كلمة المرور"),
    }
    let hash = bcrypt::hash(&input.new_password, 4).unwrap_or_default();
    if hash.is_empty() {
        return err(StatusCode::INTERNAL_SERVER_ERROR, "تعذر تشفير كلمة المرور");
    }
    let _ = db::exec(&st, "UPDATE users SET password_hash = ? WHERE id = ?", &[s(&hash), s(&user.id)]).await;
    json_ok(json!({ "ok": true }))
}

#[derive(serde::Deserialize)]
pub struct OrderInput {
    pub service_id: String,
    pub title: String,
    #[serde(default)]
    pub details: String,
}

pub async fn create_order(State(st): State<St>, req: Request) -> Response {
    let user = match need_user(&req) {
        Ok(u) => u,
        Err(r) => return r,
    };
    let input: OrderInput = match body(req).await {
        Ok(v) => v,
        Err(r) => return r,
    };
    if input.title.trim().len() < 3 {
        return err(StatusCode::BAD_REQUEST, "اكتب عنواناً واضحاً لمشروعك");
    }
    match store::create_order(&st, &user.id, &input.service_id, input.title.trim(), &input.details).await {
        Ok(order) => {
            notify::publish(&st, "role:admin", json!({"type":"refresh","topic":"orders"})).await;
            notify::publish(&st, &format!("user:{}", user.id), json!({"type":"notification","notification":{"title":"تم استلام طلبك","kind":"order"}})).await;
            json_ok(json!({ "order": order }))
        }
        Err(e) => err(StatusCode::BAD_REQUEST, &e),
    }
}

pub async fn my_rentals(State(st): State<St>, req: Request) -> Response {
    let user = match need_user(&req) {
        Ok(u) => u,
        Err(r) => return r,
    };
    let rentals = store::my_rentals(&st, &user.id).await;
    json_ok(json!({ "rentals": rentals }))
}

#[derive(serde::Deserialize)]
pub struct RentalInput {
    pub project_id: String,
    #[serde(default = "default_months")]
    pub months: i64,
}

fn default_months() -> i64 {
    1
}

pub async fn create_rental(State(st): State<St>, req: Request) -> Response {
    let user = match need_user(&req) {
        Ok(u) => u,
        Err(r) => return r,
    };
    let input: RentalInput = match body(req).await {
        Ok(v) => v,
        Err(r) => return r,
    };
    match store::create_rental(&st, &user.id, &input.project_id, input.months).await {
        Ok(rental) => {
            notify::publish(&st, "role:admin", json!({"type":"refresh","topic":"rentals"})).await;
            notify::publish(&st, &format!("user:{}", user.id), json!({"type":"notification","notification":{"title":"تم استلام طلب الاستئجار","kind":"rental"}})).await;
            json_ok(json!({ "rental": rental }))
        }
        Err(e) => err(StatusCode::BAD_REQUEST, &e),
    }
}

pub async fn wallet(State(st): State<St>, req: Request) -> Response {
    let user = match need_user(&req) {
        Ok(u) => u,
        Err(r) => return r,
    };
    let u = match db::get_user_by_id(&st, &user.id).await {
        Some(u) => u,
        None => return err(StatusCode::NOT_FOUND, "المستخدم غير موجود"),
    };
    let transactions = store::transactions_for(&st, &user.id).await;
    json_ok(json!({ "balance_egp": u.balance_egp, "transactions": transactions }))
}

#[derive(serde::Deserialize)]
pub struct TopupInput {
    pub amount: f64,
}

pub async fn wallet_topup(State(st): State<St>, req: Request) -> Response {
    let user = match need_user(&req) {
        Ok(u) => u,
        Err(r) => return r,
    };
    let input: TopupInput = match body(req).await {
        Ok(v) => v,
        Err(r) => return r,
    };
    if !(50.0..=200000.0).contains(&input.amount) {
        return err(StatusCode::BAD_REQUEST, "قيمة الشحن يجب أن تكون بين 50 و 200,000 ج.م");
    }
    match db::credit_user(&st, &user.id, input.amount, "topup", "شحن المحفظة عبر بوابة الدفع التجريبية").await {
        Ok(balance) => {
            db::add_notification(&st, &user.id, "تم شحن محفظتك", &format!("أُضيف مبلغ {:.0} ج.م إلى محفظتك بنجاح.", input.amount), "wallet").await;
            notify::publish(&st, &format!("user:{}", user.id), json!({"type":"notification","notification":{"title":"تم شحن المحفظة","kind":"wallet"}})).await;
            json_ok(json!({ "ok": true, "balance_egp": balance }))
        }
        Err(e) => err(StatusCode::INTERNAL_SERVER_ERROR, &e),
    }
}

pub async fn my_notifications(State(st): State<St>, req: Request) -> Response {
    let user = match need_user(&req) {
        Ok(u) => u,
        Err(r) => return r,
    };
    let notifications = store::notifications_for(&st, &user.id).await;
    json_ok(json!({ "notifications": notifications }))
}

pub async fn read_all_notifications(State(st): State<St>, req: Request) -> Response {
    let user = match need_user(&req) {
        Ok(u) => u,
        Err(r) => return r,
    };
    let _ = db::exec(&st, "UPDATE notifications SET read = 1 WHERE user_id = ?", &[s(&user.id)]).await;
    json_ok(json!({"ok": true}))
}

// ---------------------------------------------------------------------------
// Internal
// ---------------------------------------------------------------------------

pub async fn internal_ping(State(st): State<St>) -> Response {
    json_ok(json!({
        "ok": true,
        "engine": notify::engine_health(&st).await,
    }))
}

// unused-import guards
#[allow(dead_code)]
fn _unused(_: V) {}
#[allow(dead_code)]
fn _s_(v: &str) -> V {
    s(v)
}
