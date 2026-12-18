use axum::extract::{State, Request};
use axum::http::{header::AUTHORIZATION, StatusCode};
use axum::middleware::Next;
use axum::response::{IntoResponse, Response};
use axum::Json;
use jsonwebtoken::{decode, encode, Algorithm, DecodingKey, EncodingKey, Header, Validation};
use serde::{Deserialize, Serialize};
use serde_json::json;

use crate::{db, St};

#[derive(Clone, Serialize, Deserialize)]
pub struct Claims {
    pub sub: String, // user id
    pub role: String,
    pub name: String,
    pub exp: usize,
}

#[derive(Clone, Serialize, Deserialize)]
pub struct AuthUser {
    pub id: String,
    pub role: String,
    pub name: String,
}

pub fn make_token(secret: &str, id: &str, role: &str, name: &str) -> String {
    let exp = (chrono::Utc::now() + chrono::Duration::days(7)).timestamp() as usize;
    let claims = Claims {
        sub: id.to_string(),
        role: role.to_string(),
        name: name.to_string(),
        exp,
    };
    encode(
        &Header::new(Algorithm::HS256),
        &claims,
        &EncodingKey::from_secret(secret.as_bytes()),
    )
    .unwrap_or_default()
}

pub fn decode_token(secret: &str, token: &str) -> Result<AuthUser, StatusCode> {
    let data = decode::<Claims>(
        token,
        &DecodingKey::from_secret(secret.as_bytes()),
        &Validation::new(Algorithm::HS256),
    )
    .map_err(|_| StatusCode::UNAUTHORIZED)?;
    Ok(AuthUser {
        id: data.claims.sub,
        role: data.claims.role,
        name: data.claims.name,
    })
}

/// Middleware: attaches AuthUser when a valid bearer token exists.
/// Routes that need auth return 401 from the handler via `need_user`.
pub async fn auth_middleware(
    axum::extract::State(state): axum::extract::State<St>,
    mut req: Request,
    next: Next,
) -> Response {
    if let Some(raw) = req.headers().get(AUTHORIZATION).and_then(|v| v.to_str().ok()) {
        let token = raw.strip_prefix("Bearer ").unwrap_or(raw);
        if let Ok(user) = decode_token(&state.jwt_secret, token) {
            req.extensions_mut().insert(user);
        }
    }
    next.run(req).await
}

pub fn need_user(req: &Request) -> Result<AuthUser, Response> {
    req.extensions().get::<AuthUser>().cloned().ok_or_else(|| {
        (
            StatusCode::UNAUTHORIZED,
            Json(json!({"error": "يجب تسجيل الدخول أولاً"})),
        )
            .into_response()
    })
}

pub fn need_admin(req: &Request) -> Result<AuthUser, Response> {
    let user = need_user(req)?;
    if user.role != "admin" {
        return Err((
            StatusCode::FORBIDDEN,
            Json(json!({"error": "هذه الصفحة مخصصة للمشرفين فقط"})),
        )
            .into_response());
    }
    Ok(user)
}

#[derive(Deserialize)]
pub struct RegisterInput {
    pub name: String,
    pub email: String,
    pub password: String,
    #[serde(default)]
    pub phone: String,
}

#[derive(Deserialize)]
pub struct LoginInput {
    pub email: String,
    pub password: String,
}

fn ok_user(u: &db::User, state: &St) -> Response {
    let token = make_token(&state.jwt_secret, &u.id, &u.role, &u.name);
    Json(json!({
        "token": token,
        "user": u,
    }))
    .into_response()
}

pub async fn register(State(state): State<St>, Json(input): Json<RegisterInput>) -> Response {
    let email = input.email.trim().to_lowercase();
    if input.name.trim().len() < 2 || !email.contains('@') || input.password.len() < 6 {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({"error": "تحقق من البيانات: الاسم والبريد وكلمة مرور من 6 أحرف على الأقل"})),
        )
            .into_response();
    }
    if (db::get_user_by_email(&state, &email).await).is_some() {
        return (
            StatusCode::CONFLICT,
            Json(json!({"error": "هذا البريد مسجل بالفعل، جرّب تسجيل الدخول"})),
        )
            .into_response();
    }
    let hash = bcrypt::hash(&input.password, 4).unwrap_or_default();
    match db::create_user(&state, &input.name.trim(), &email, &hash, "user", &input.phone).await {
        Some(u) => {
            db::add_notification(
                &state,
                &u.id,
                "أهلاً بك في ElmoorX",
                "تم إنشاء حسابك بنجاح. ابدأ بطلب مشروعك الأول أو استأجر نظاماً جاهزاً من السوق.",
                "success",
            )
            .await;
            db::add_notification(&state, "", "عضو جديد", &format!("انضم المستخدم {} إلى المنصة", u.name), "system").await;
            ok_user(&u, &state)
        }
        None => (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({"error": "تعذر إنشاء الحساب، حاول مرة أخرى"})),
        )
            .into_response(),
    }
}

pub async fn login(State(state): State<St>, Json(input): Json<LoginInput>) -> Response {
    let email = input.email.trim().to_lowercase();
    match db::get_user_by_email(&state, &email).await {
        Some(u) => {
            if bcrypt::verify(&input.password, &u.password_hash).unwrap_or(false) {
                if u.status != "active" {
                    return (
                        StatusCode::FORBIDDEN,
                        Json(json!({"error": "تم تعليق هذا الحساب، تواصل مع الدعم"})),
                    )
                        .into_response();
                }
                ok_user(&u, &state)
            } else {
                (
                    StatusCode::UNAUTHORIZED,
                    Json(json!({"error": "البريد الإلكتروني أو كلمة المرور غير صحيحة"})),
                )
                    .into_response()
            }
        }
        None => (
            StatusCode::UNAUTHORIZED,
            Json(json!({"error": "البريد الإلكتروني أو كلمة المرور غير صحيحة"})),
        )
            .into_response(),
    }
}
