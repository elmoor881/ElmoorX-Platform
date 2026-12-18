use axum::extract::{Path, Request, State};
use axum::http::StatusCode;
use axum::response::Response;
use serde_json::{json, Value};

use crate::auth::need_admin;
use crate::routes::{err, json_ok};
use crate::St;

/// Full control over the Render.com account through the Render API.
/// The API key lives server-side only (RENDER_API_KEY env) — never in the browser.

fn map_err_status(status: StatusCode, msg: &str) -> Response {
    err(status, msg)
}

/// Performs a Render API call with ureq inside spawn_blocking.
async fn render_call(st: &St, method: &str, path: &str, json_body: Option<Value>) -> Result<(u16, Value), Response> {
    if st.render_key.is_empty() {
        return Err(err(StatusCode::SERVICE_UNAVAILABLE, "RENDER_API_KEY غير مضبوط على الخادم — أضف المفتاح في متغيرات البيئة"));
    }
    let agent = st.http.clone();
    let key = st.render_key.clone();
    let url = format!("https://api.render.com/v1{path}");
    let method = method.to_string();

    tokio::task::spawn_blocking(move || {
        let call = match method.as_str() {
            "POST" => {
                let r = agent.post(&url).set("Authorization", &format!("Bearer {key}"));
                match json_body {
                    Some(b) => r.send_json(b),
                    None => r.send_string("{}"),
                }
            }
            _ => agent.get(&url).set("Authorization", &format!("Bearer {key}")).call(),
        };
        match call {
            Ok(res) => {
                let status = res.status();
                let body: Value = res.into_json().unwrap_or(Value::Null);
                Ok((status.into(), body))
            }
            Err(ureq::Error::Status(code, res)) => {
                let body: Value = res.into_json().unwrap_or(Value::Null);
                Ok((code, body))
            }
            Err(e) => Err(err(StatusCode::BAD_GATEWAY, &format!("تعذر الوصول إلى Render: {e}"))),
        }
    })
    .await
    .map_err(|e| err(StatusCode::INTERNAL_SERVER_ERROR, &format!("task error: {e}")))?
}

async fn render_get(st: &St, path: &str) -> Result<Value, Response> {
    let (status, body) = render_call(st, "GET", path, None).await?;
    if !(200..300).contains(&status) {
        let msg = body
            .get("message")
            .and_then(|m| m.as_str())
            .unwrap_or("Render رفض الطلب — تحقق من صلاحية المفتاح");
        return Err(map_err_status(StatusCode::from_u16(status).unwrap_or(StatusCode::BAD_GATEWAY), msg));
    }
    Ok(body)
}

async fn render_post(st: &St, path: &str, json_body: Value) -> Result<Value, Response> {
    let (status, body) = render_call(st, "POST", path, Some(json_body)).await?;
    if !(200..300).contains(&status) {
        let msg = body
            .get("message")
            .and_then(|m| m.as_str())
            .unwrap_or("Render رفض الطلب");
        return Err(map_err_status(StatusCode::from_u16(status).unwrap_or(StatusCode::BAD_GATEWAY), msg));
    }
    Ok(body)
}

async fn resolve_owner(st: &St) -> String {
    if !st.render_owner.is_empty() {
        return st.render_owner.clone();
    }
    if let Ok(v) = render_get(st, "/owners?limit=1").await {
        if let Some(first) = v.as_array().and_then(|a| a.first()) {
            let id = first
                .get("owner")
                .and_then(|o| o.get("id"))
                .and_then(|i| i.as_str())
                .unwrap_or("")
                .to_string();
            return id;
        }
    }
    String::new()
}

fn map_service(svc: &Value) -> Value {
    json!({
        "id": svc.get("id").cloned().unwrap_or(json!("")),
        "name": svc.get("name").cloned().unwrap_or(json!("")),
        "type": svc.get("type").cloned().unwrap_or(json!("")),
        "plan": svc.get("plan").cloned().unwrap_or(json!("")),
        "repo": svc.get("repo").cloned().unwrap_or(json!("")),
        "branch": svc.get("branch").cloned().unwrap_or(json!("")),
        "root_dir": svc.get("rootDir").cloned().unwrap_or(json!("")),
        "suspended": svc.get("suspended").cloned().unwrap_or(json!("")),
        "suspended_at": svc.get("suspendedAt").cloned().unwrap_or(json!("")),
        "created_at": svc.get("createdAt").cloned().unwrap_or(json!("")),
        "updated_at": svc.get("updatedAt").cloned().unwrap_or(json!("")),
        "dashboard_url": svc.get("dashboardUrl").cloned().unwrap_or(json!("")),
        "slug": svc.get("slug").cloned().unwrap_or(json!("")),
    })
}

pub async fn overview(State(st): State<St>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let body = match render_get(&st, "/services?limit=30&includePreviews=false").await {
        Ok(b) => b,
        Err(r) => return r,
    };
    // Render paginates as: [{ "service": {...}, "cursor": "..." }, ...]
    let raw_list: Vec<Value> = body
        .as_array()
        .map(|a| {
            a.iter()
                .map(|item| item.get("service").cloned().unwrap_or(item.clone()))
                .collect()
        })
        .unwrap_or_default();
    let services: Vec<Value> = raw_list.iter().map(map_service).collect();
    json_ok(json!({
        "services": services,
        "count": services.len(),
        "api_key_present": !st.render_key.is_empty(),
    }))
}

pub async fn deploys(State(st): State<St>, Path(id): Path<String>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let body = match render_get(&st, &format!("/services/{id}/deploys?limit=10")).await {
        Ok(b) => b,
        Err(r) => return r,
    };
    let raw_list: Vec<Value> = body
        .as_array()
        .map(|a| {
            a.iter()
                .map(|item| item.get("deploy").cloned().unwrap_or(item.clone()))
                .collect()
        })
        .unwrap_or_default();
    let deploys: Vec<Value> = raw_list
        .iter()
        .map(|d| {
            json!({
                "id": d.get("id").cloned().unwrap_or(json!("")),
                "status": d.get("status").cloned().unwrap_or(json!("")),
                "commit": {
                    "id": d.pointer("/commit/id").cloned().unwrap_or(json!("")),
                    "message": d.pointer("/commit/message").cloned().unwrap_or(json!("")),
                    "created_at": d.pointer("/commit/createdAt").cloned().unwrap_or(json!("")),
                },
                "created_at": d.get("createdAt").cloned().unwrap_or(json!("")),
                "updated_at": d.get("updatedAt").cloned().unwrap_or(json!("")),
                "finished_at": d.get("finishedAt").cloned().unwrap_or(json!("")),
            })
        })
        .collect();
    json_ok(json!({ "deploys": deploys }))
}

pub async fn trigger_deploy(State(st): State<St>, Path(id): Path<String>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let body = match render_post(&st, &format!("/services/{id}/deploys"), json!({ "clearCache": "preserve" })).await {
        Ok(b) => b,
        Err(r) => return r,
    };
    json_ok(json!({
        "ok": true,
        "deploy": {
            "id": body.get("id").cloned().unwrap_or(json!("")),
            "status": body.get("status").cloned().unwrap_or(json!("")),
            "created_at": body.get("createdAt").cloned().unwrap_or(json!("")),
        }
    }))
}

pub async fn service_action(
    State(st): State<St>,
    Path((id, action)): Path<(String, String)>,
    req: Request,
) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    match action.as_str() {
        "suspend" | "resume" => {
            let _ = match render_post(&st, &format!("/services/{id}/{action}"), json!({})).await {
                Ok(b) => b,
                Err(r) => return r,
            };
            json_ok(json!({"ok": true, "action": action}))
        }
        other => err(StatusCode::BAD_REQUEST, &format!("أمر غير مدعوم: {other}")),
    }
}

pub async fn service_logs(State(st): State<St>, Path(id): Path<String>, req: Request) -> Response {
    if let Err(r) = need_admin(&req) {
        return r;
    }
    let owner = resolve_owner(&st).await;
    if owner.is_empty() {
        return err(StatusCode::BAD_GATEWAY, "تعذر تحديد حساب Render (owner) — تحقق من المفتاح");
    }
    let body = match render_get(
        &st,
        &format!("/logs?ownerId={owner}&resource={id}&type=build&direction=backward&limit=80"),
    )
    .await
    {
        Ok(b) => b,
        Err(r) => return r,
    };
    // response shape: { "hasMore": bool, "logs": [ { id, message, labels, timestamp } ] }
    let empty = Vec::new();
    let entries = body.get("logs").and_then(|l| l.as_array()).unwrap_or(&empty);
    let logs: Vec<Value> = entries
        .iter()
        .map(|l| {
            json!({
                "message": l.get("message").cloned().unwrap_or(json!("")),
                "level": l
                    .get("labels")
                    .and_then(|ls| ls.as_array())
                    .and_then(|ls| {
                        ls.iter()
                            .find(|x| x.get("name").and_then(|n| n.as_str()) == Some("level"))
                            .and_then(|x| x.get("value"))
                    })
                    .cloned()
                    .unwrap_or(json!("info")),
                "timestamp": l.get("timestamp").cloned().unwrap_or(json!("")),
            })
        })
        .collect();
    json_ok(json!({ "logs": logs }))
}
