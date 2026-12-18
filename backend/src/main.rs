mod admin;
mod auth;
mod db;
mod notify;
mod render_api;
mod routes;
mod store;

use axum::extract::State;
use axum::http::{header, HeaderValue, Method, Request, StatusCode};
use axum::middleware::Next;
use axum::response::Response;
use axum::routing::{get, post, put};
use axum::{middleware, Json, Router};
use std::sync::{Arc, Mutex};

use crate::db::Db;

pub struct AppState {
    pub db: Db,
    pub http: ureq::Agent,
    pub jwt_secret: String,
    pub engine_url: String,
    pub render_key: String,
    pub render_owner: String,
    pub driver: String,
}

pub type St = Arc<AppState>;

fn bind_addr() -> String {
    if let Ok(b) = std::env::var("BIND") {
        return b;
    }
    let port = std::env::var("PORT").unwrap_or_else(|_| "4000".into());
    format!("0.0.0.0:{port}")
}

async fn cors_mw(req: Request<axum::body::Body>, next: Next) -> Response {
    let origin = req
        .headers()
        .get(header::ORIGIN)
        .and_then(|v| v.to_str().ok())
        .map(|v| v.to_string());
    let allow = match origin {
        Some(o) if o.contains("localhost") || o.contains("onrender.com") || o.contains("127.0.0.1") => o,
        _ => "*".to_string(),
    };
    // Browsers send a CORS preflight (OPTIONS) before every cross-origin
    // POST/PUT. Without an explicit route axum answers 405 and the admin panel
    // (served on its own onrender.com domain) can never login or mutate data.
    // Answer preflights here, before routing, with 200 + the CORS headers.
    if req.method() == Method::OPTIONS {
        let mut res = Response::new(axum::body::Body::empty());
        let headers = res.headers_mut();
        headers.insert(header::ACCESS_CONTROL_ALLOW_ORIGIN, allow.parse().unwrap_or(HeaderValue::from_static("*")));
        headers.insert(
            header::ACCESS_CONTROL_ALLOW_METHODS,
            HeaderValue::from_static("GET, POST, PUT, DELETE, OPTIONS"),
        );
        headers.insert(
            header::ACCESS_CONTROL_ALLOW_HEADERS,
            HeaderValue::from_static("Content-Type, Authorization"),
        );
        headers.insert(header::ACCESS_CONTROL_MAX_AGE, HeaderValue::from_static("600"));
        return res;
    }
    let mut res = next.run(req).await;
    let headers = res.headers_mut();
    headers.insert(header::ACCESS_CONTROL_ALLOW_ORIGIN, allow.parse().unwrap_or(HeaderValue::from_static("*")));
    headers.insert(
        header::ACCESS_CONTROL_ALLOW_METHODS,
        HeaderValue::from_static("GET, POST, PUT, DELETE, OPTIONS"),
    );
    headers.insert(
        header::ACCESS_CONTROL_ALLOW_HEADERS,
        HeaderValue::from_static("Content-Type, Authorization"),
    );
    res
}

async fn options_ok() -> Response {
    let mut res = Response::new(axum::body::Body::empty());
    *res.status_mut() = StatusCode::OK;
    res
}

#[tokio::main]
async fn main() {
    let jwt_secret = std::env::var("JWT_SECRET").unwrap_or_else(|_| "elmoorx-dev-secret-change-me".into());
    let engine_url = std::env::var("NOTIF_ENGINE_URL").unwrap_or_else(|_| "http://127.0.0.1:4001".into());
    let render_key = std::env::var("RENDER_API_KEY").unwrap_or_default();
    let render_owner = std::env::var("RENDER_OWNER_ID").unwrap_or_default();

    let database_url =
        std::env::var("DATABASE_URL").unwrap_or_else(|_| "sqlite:data/elmoorx.db?mode=rwc".into());
    println!("[elmoorx-backend] connecting database ...");

    let (db_pool, driver) = if database_url.starts_with("postgres") {
        let client = connect_postgres(&database_url).await.expect("failed to connect database (check DATABASE_URL)");
        (Db::Pg(Arc::new(client)), "postgres")
    } else {
        let path = database_url.trim_start_matches("sqlite:");
        let path = path.split('?').next().unwrap_or(path);
        if let Some(dir) = std::path::Path::new(path).parent() {
            let _ = std::fs::create_dir_all(dir);
        }
        let conn = rusqlite::Connection::open(path)
            .or_else(|_| rusqlite::Connection::open_with_flags(path, rusqlite::OpenFlags::SQLITE_OPEN_READ_WRITE | rusqlite::OpenFlags::SQLITE_OPEN_CREATE))
            .expect("failed to open sqlite database");
        let _ = conn.execute_batch("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;");
        (Db::Sq(Arc::new(Mutex::new(conn))), "sqlite")
    };
    println!("[elmoorx-backend] database ready ({driver})");

    let agent = ureq::AgentBuilder::new()
        .timeout(std::time::Duration::from_secs(30))
        .build();

    let state = Arc::new(AppState {
        db: db_pool,
        http: agent,
        jwt_secret,
        engine_url,
        render_key,
        render_owner,
        driver: driver.to_string(),
    });

    db::ensure_schema(&state).await;
    store::seed(&state).await;
    notify::ping_engine(&state).await;

    let app = Router::new()
        // ---------- public ----------
        .route("/api/health", get(routes::health))
        .route("/api/site", get(routes::site_settings))
        .route("/api/services", get(routes::list_services))
        .route("/api/rentals/projects", get(routes::list_rent_projects))
        .route("/api/leads", post(routes::submit_lead))
        .route("/api/contact", post(routes::submit_contact))
        .route("/api/auth/register", post(auth::register))
        .route("/api/auth/login", post(auth::login))
        // ---------- user (auth) ----------
        .route("/api/me", get(routes::me))
        .route("/api/me/profile", put(routes::update_profile))
        .route("/api/me/password", put(routes::update_password))
        .route("/api/orders", get(routes::my_orders))
        .route("/api/orders", post(routes::create_order))
        .route("/api/rentals", get(routes::my_rentals))
        .route("/api/rentals", post(routes::create_rental))
        .route("/api/wallet", get(routes::wallet))
        .route("/api/wallet/topup", post(routes::wallet_topup))
        .route("/api/notifications", get(routes::my_notifications))
        .route("/api/notifications/read-all", post(routes::read_all_notifications))
        // ---------- admin ----------
        .route("/api/admin/overview", get(admin::overview))
        .route("/api/admin/users", get(admin::list_users))
        .route("/api/admin/users/{id}/status", post(admin::user_status))
        .route("/api/admin/users/{id}/credit", post(admin::user_credit))
        .route("/api/admin/orders", get(admin::list_orders))
        .route("/api/admin/orders/{id}", post(admin::update_order))
        .route("/api/admin/rentals", get(admin::list_rentals))
        .route("/api/admin/rentals/{id}", post(admin::update_rental))
        .route("/api/admin/services", get(admin::admin_list_services))
        .route("/api/admin/services", post(admin::create_service))
        .route("/api/admin/services/{id}", put(admin::update_service))
        .route("/api/admin/services/{id}/toggle", post(admin::toggle_service))
        .route("/api/admin/rent-projects", get(admin::admin_list_rent_projects))
        .route("/api/admin/rent-projects", post(admin::create_rent_project))
        .route("/api/admin/rent-projects/{id}", put(admin::update_rent_project))
        .route("/api/admin/rent-projects/{id}/toggle", post(admin::toggle_rent_project))
        .route("/api/admin/campaigns", get(admin::list_campaigns))
        .route("/api/admin/campaigns", post(admin::create_campaign))
        .route("/api/admin/campaigns/{id}", put(admin::update_campaign))
        .route("/api/admin/leads", get(admin::list_leads))
        .route("/api/admin/leads/{id}", post(admin::update_lead))
        .route("/api/admin/messages", get(admin::list_messages))
        .route("/api/admin/messages/{id}", post(admin::update_message))
        .route("/api/admin/settings", get(admin::get_settings))
        .route("/api/admin/settings", put(admin::put_settings))
        .route("/api/admin/notifications/broadcast", post(admin::broadcast))
        .route("/api/admin/engine/stats", get(admin::engine_stats))
        // ---------- render control ----------
        .route("/api/admin/render/overview", get(render_api::overview))
        .route("/api/admin/render/services/{id}/deploys", get(render_api::deploys))
        .route("/api/admin/render/services/{id}/deploys", post(render_api::trigger_deploy))
        .route("/api/admin/render/services/{id}/{action}", post(render_api::service_action))
        .route("/api/admin/render/logs/{id}", get(render_api::service_logs))
        .route_layer(middleware::from_fn_with_state(state.clone(), auth::auth_middleware))
        // ---------- internal ----------
        .route("/internal/ping", get(routes::internal_ping))
        .route("/health", get(routes::health))
        .route("/api/health", axum::routing::options(options_ok))
        .layer(middleware::from_fn(cors_mw))
        .with_state(state);

    let bind = bind_addr();
    let listener = tokio::net::TcpListener::bind(&bind).await.expect("cannot bind port");
    println!("[elmoorx-backend] serving on http://{bind}");
    axum::serve(listener, app).await.unwrap();
}

async fn connect_postgres(url: &str) -> Result<tokio_postgres::Client, String> {
    // try TLS first (managed providers), fall back to plain
    {
        rustls::crypto::ring::default_provider()
            .install_default()
            .ok();
        let tls_config = rustls::ClientConfig::builder()
            .dangerous()
            .with_custom_certificate_verifier(Arc::new(danger::NoVerify))
            .with_no_client_auth();
        let connector = tokio_postgres_rustls::MakeRustlsConnect::new(tls_config);
        if let Ok((client, conn)) = tokio_postgres::connect(url, connector).await {
            tokio::spawn(async move {
                let _ = conn.await;
            });
            return Ok(client);
        }
    }
    let (client, conn) = tokio_postgres::connect(url, tokio_postgres::NoTls)
        .await
        .map_err(|e| e.to_string())?;
    tokio::spawn(async move {
        let _ = conn.await;
    });
    Ok(client)
}

mod danger {
    use rustls::client::danger::{HandshakeSignatureValid, ServerCertVerified, ServerCertVerifier};
    use rustls::pki_types::{CertificateDer, ServerName, UnixTime};
    use rustls::{DigitallySignedStruct, SignatureScheme};

    #[derive(Debug)]
    pub struct NoVerify;

    impl ServerCertVerifier for NoVerify {
        fn verify_server_cert(
            &self,
            _end_entity: &CertificateDer<'_>,
            _intermediates: &[CertificateDer<'_>],
            _server_name: &ServerName<'_>,
            _ocsp_response: &[u8],
            _now: UnixTime,
        ) -> Result<ServerCertVerified, rustls::Error> {
            Ok(ServerCertVerified::assertion())
        }

        fn verify_tls12_signature(
            &self,
            _message: &[u8],
            _cert: &CertificateDer<'_>,
            _dss: &DigitallySignedStruct,
        ) -> Result<HandshakeSignatureValid, rustls::Error> {
            Ok(HandshakeSignatureValid::assertion())
        }

        fn verify_tls13_signature(
            &self,
            _message: &[u8],
            _cert: &CertificateDer<'_>,
            _dss: &DigitallySignedStruct,
        ) -> Result<HandshakeSignatureValid, rustls::Error> {
            Ok(HandshakeSignatureValid::assertion())
        }

        fn supported_verify_schemes(&self) -> Vec<SignatureScheme> {
            vec![
                SignatureScheme::RSA_PKCS1_SHA256,
                SignatureScheme::RSA_PKCS1_SHA384,
                SignatureScheme::RSA_PKCS1_SHA512,
                SignatureScheme::ECDSA_NISTP256_SHA256,
                SignatureScheme::ECDSA_NISTP384_SHA384,
                SignatureScheme::ED25519,
                SignatureScheme::RSA_PSS_SHA256,
                SignatureScheme::RSA_PSS_SHA384,
                SignatureScheme::RSA_PSS_SHA512,
            ]
        }
    }
}
