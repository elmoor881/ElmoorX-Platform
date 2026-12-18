use serde_json::json;
use serde_json::Value;

use crate::St;

/// Push a realtime event to the notification engine.
/// Never fails the request: engine outages are logged and the data is still persisted.
pub async fn publish(st: &St, target: &str, payload: Value) {
    let agent = st.http.clone();
    let url = format!("{}/publish", st.engine_url.trim_end_matches('/'));
    let secret = st.jwt_secret.clone();
    let body = json!({"target": target, "payload": payload});
    tokio::task::spawn_blocking(move || {
        let res = agent
            .post(&url)
            .set("x-engine-secret", &secret)
            .send_json(body);
        if let Err(e) = res {
            println!("[notify] engine publish failed: {e}");
        }
    })
    .await
    .ok();
}

pub async fn engine_health(st: &St) -> bool {
    let agent = st.http.clone();
    let url = format!("{}/health", st.engine_url.trim_end_matches('/'));
    tokio::task::spawn_blocking(move || {
        matches!(
            agent.get(&url).timeout(std::time::Duration::from_secs(3)).call(),
            Ok(_)
        )
    })
    .await
    .unwrap_or(false)
}

/// Real presence numbers from the notification engine.
pub async fn engine_stats(st: &St) -> (i64, i64) {
    let agent = st.http.clone();
    let url = format!("{}/stats", st.engine_url.trim_end_matches('/'));
    tokio::task::spawn_blocking(move || {
        match agent.get(&url).timeout(std::time::Duration::from_secs(3)).call() {
            Ok(res) => match res.into_json::<Value>() {
                Ok(v) => (
                    v.get("users").and_then(|x| x.as_i64()).unwrap_or(0),
                    v.get("guests").and_then(|x| x.as_i64()).unwrap_or(0),
                ),
                Err(_) => (0, 0),
            },
            Err(_) => (0, 0),
        }
    })
    .await
    .unwrap_or((0, 0))
}

pub async fn ping_engine(st: &St) {
    let ok = engine_health(st).await;
    println!("[notify] engine at {} is {}", st.engine_url, if ok { "reachable" } else { "not reachable yet" });
}
