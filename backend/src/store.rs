use serde::Serialize;
use serde_json::json;

use crate::db::{self, j_b, j_f, j_i, j_s, s, V};
use crate::St;

// ---------------------------------------------------------------------------
// Services (programming offers, EGP)
// ---------------------------------------------------------------------------

#[derive(Clone, Serialize)]
pub struct Service {
    pub id: String,
    pub slug: String,
    pub name: String,
    pub description: String,
    pub category: String,
    pub price_egp: f64,
    pub delivery_days: i64,
    pub features: Vec<String>,
    pub popular: bool,
    pub active: bool,
    pub sort: i64,
}

fn map_service(r: &[db::J]) -> Service {
    let feats = j_s(&r[7]);
    Service {
        id: j_s(&r[0]),
        slug: j_s(&r[1]),
        name: j_s(&r[2]),
        description: j_s(&r[3]),
        category: j_s(&r[4]),
        price_egp: j_f(&r[5]),
        delivery_days: j_i(&r[6]),
        features: serde_json::from_str(&feats).unwrap_or_default(),
        popular: j_i(&r[8]) == 1,
        active: j_i(&r[9]) == 1,
        sort: j_i(&r[10]),
    }
}

const SVC_COLS: &str =
    "SELECT id, slug, name, description, category, price_egp, delivery_days, features, popular, active, sort FROM services";

pub async fn list_services(st: &St, active_only: bool) -> Vec<Service> {
    let sql = if active_only {
        format!("{SVC_COLS} WHERE active = 1 ORDER BY sort, price_egp")
    } else {
        format!("{SVC_COLS} ORDER BY sort, price_egp")
    };
    db::q_rows(st, &sql, &[]).await.unwrap_or_default().iter().map(|r| map_service(r)).collect()
}

pub async fn get_service(st: &St, id: &str) -> Option<Service> {
    let row = db::q_row(st, &format!("{SVC_COLS} WHERE id = ? OR slug = ?"), &[s(id), s(id)]).await.ok()??;
    Some(map_service(&row))
}

#[derive(serde::Deserialize)]
pub struct ServiceInput {
    pub name: String,
    pub slug: String,
    pub description: String,
    pub category: String,
    pub price_egp: f64,
    pub delivery_days: i64,
    #[serde(default)]
    pub features: Vec<String>,
    #[serde(default)]
    pub popular: bool,
}

pub async fn upsert_service(st: &St, input: &ServiceInput, id: Option<&str>) -> Result<(), String> {
    let feats = serde_json::to_string(&input.features).unwrap_or_else(|_| "[]".into());
    match id {
        Some(id) => {
            db::exec(
                st,
                "UPDATE services SET slug=?, name=?, description=?, category=?, price_egp=?, delivery_days=?, features=?, popular=? WHERE id=?",
                &[
                    s(&input.slug), s(&input.name), s(&input.description), s(&input.category),
                    V::F(input.price_egp), V::I(input.delivery_days), s(&feats),
                    V::I(if input.popular { 1 } else { 0 }), s(id),
                ],
            )
            .await?;
        }
        None => {
            let nid = db::uid();
            db::exec(
                st,
                "INSERT INTO services (id, slug, name, description, category, price_egp, delivery_days, features, popular, active, sort)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 99)",
                &[
                    s(&nid), s(&input.slug), s(&input.name), s(&input.description), s(&input.category),
                    V::F(input.price_egp), V::I(input.delivery_days), s(&feats),
                    V::I(if input.popular { 1 } else { 0 }),
                ],
            )
            .await?;
        }
    }
    Ok(())
}

pub async fn toggle_service(st: &St, id: &str) {
    let _ = db::exec(st, "UPDATE services SET active = CASE WHEN active = 1 THEN 0 ELSE 1 END WHERE id = ?", &[s(id)]).await;
}

// ---------------------------------------------------------------------------
// Rent projects (rentable ready-made systems)
// ---------------------------------------------------------------------------

#[derive(Clone, Serialize)]
pub struct RentProject {
    pub id: String,
    pub name: String,
    pub description: String,
    pub category: String,
    pub tech: String,
    pub monthly_price_egp: f64,
    pub deposit_egp: f64,
    pub demo_url: String,
    pub icon: String,
    pub active: bool,
}

fn map_rent(r: &[db::J]) -> RentProject {
    RentProject {
        id: j_s(&r[0]),
        name: j_s(&r[1]),
        description: j_s(&r[2]),
        category: j_s(&r[3]),
        tech: j_s(&r[4]),
        monthly_price_egp: j_f(&r[5]),
        deposit_egp: j_f(&r[6]),
        demo_url: j_s(&r[7]),
        icon: j_s(&r[8]),
        active: j_i(&r[9]) == 1,
    }
}

const RENT_COLS: &str =
    "SELECT id, name, description, category, tech, monthly_price_egp, deposit_egp, demo_url, icon, active FROM rent_projects";

pub async fn list_rent_projects(st: &St, active_only: bool) -> Vec<RentProject> {
    let sql = if active_only {
        format!("{RENT_COLS} WHERE active = 1 ORDER BY monthly_price_egp")
    } else {
        format!("{RENT_COLS} ORDER BY monthly_price_egp")
    };
    db::q_rows(st, &sql, &[]).await.unwrap_or_default().iter().map(|r| map_rent(r)).collect()
}

pub async fn get_rent_project(st: &St, id: &str) -> Option<RentProject> {
    let row = db::q_row(st, &format!("{RENT_COLS} WHERE id = ?"), &[s(id)]).await.ok()??;
    Some(map_rent(&row))
}

#[derive(serde::Deserialize)]
pub struct RentProjectInput {
    pub name: String,
    pub description: String,
    pub category: String,
    pub tech: String,
    pub monthly_price_egp: f64,
    pub deposit_egp: f64,
    #[serde(default)]
    pub demo_url: String,
    #[serde(default)]
    pub icon: String,
}

pub async fn upsert_rent_project(st: &St, input: &RentProjectInput, id: Option<&str>) -> Result<(), String> {
    match id {
        Some(id) => {
            db::exec(
                st,
                "UPDATE rent_projects SET name=?, description=?, category=?, tech=?, monthly_price_egp=?, deposit_egp=?, demo_url=?, icon=? WHERE id=?",
                &[
                    s(&input.name), s(&input.description), s(&input.category), s(&input.tech),
                    V::F(input.monthly_price_egp), V::F(input.deposit_egp),
                    s(&input.demo_url), s(&input.icon), s(id),
                ],
            )
            .await?;
        }
        None => {
            let nid = db::uid();
            db::exec(
                st,
                "INSERT INTO rent_projects (id, name, description, category, tech, monthly_price_egp, deposit_egp, demo_url, icon, active)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)",
                &[
                    s(&nid), s(&input.name), s(&input.description), s(&input.category), s(&input.tech),
                    V::F(input.monthly_price_egp), V::F(input.deposit_egp), s(&input.demo_url), s(&input.icon),
                ],
            )
            .await?;
        }
    }
    Ok(())
}

pub async fn toggle_rent_project(st: &St, id: &str) {
    let _ = db::exec(st, "UPDATE rent_projects SET active = CASE WHEN active = 1 THEN 0 ELSE 1 END WHERE id = ?", &[s(id)]).await;
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

#[derive(Clone, Serialize)]
pub struct Order {
    pub id: String,
    pub user_id: String,
    pub service_id: String,
    pub service_name: String,
    pub title: String,
    pub details: String,
    pub price_egp: f64,
    pub status: String,
    pub progress: i64,
    pub notes: String,
    pub created_at: String,
    pub updated_at: String,
}

fn map_order(r: &[db::J]) -> Order {
    Order {
        id: j_s(&r[0]),
        user_id: j_s(&r[1]),
        service_id: j_s(&r[2]),
        service_name: j_s(&r[3]),
        title: j_s(&r[4]),
        details: j_s(&r[5]),
        price_egp: j_f(&r[6]),
        status: j_s(&r[7]),
        progress: j_i(&r[8]),
        notes: j_s(&r[9]),
        created_at: j_s(&r[10]),
        updated_at: j_s(&r[11]),
    }
}

const ORD_COLS: &str =
    "SELECT id, user_id, service_id, service_name, title, details, price_egp, status, progress, notes, created_at, updated_at FROM orders";

pub async fn my_orders(st: &St, user_id: &str) -> Vec<Order> {
    db::q_rows(st, &format!("{ORD_COLS} WHERE user_id = ? ORDER BY created_at DESC LIMIT 100"), &[s(user_id)])
        .await
        .unwrap_or_default()
        .iter()
        .map(|r| map_order(r))
        .collect()
}

pub async fn all_orders(st: &St, status: &str) -> Vec<Order> {
    let sql = if status.is_empty() {
        format!("{ORD_COLS} ORDER BY created_at DESC LIMIT 300")
    } else {
        format!("{ORD_COLS} WHERE status = ? ORDER BY created_at DESC LIMIT 300")
    };
    let params: Vec<V> = if status.is_empty() { vec![] } else { vec![s(status)] };
    db::q_rows(st, &sql, &params).await.unwrap_or_default().iter().map(|r| map_order(r)).collect()
}

pub async fn get_order(st: &St, id: &str) -> Option<Order> {
    let row = db::q_row(st, &format!("{ORD_COLS} WHERE id = ?"), &[s(id)]).await.ok()??;
    Some(map_order(&row))
}

/// Creates an order and charges the wallet. Returns Err(message) on failure.
pub async fn create_order(st: &St, user_id: &str, service_id: &str, title: &str, details: &str) -> Result<Order, String> {
    let svc = get_service(st, service_id).await.ok_or("الخدمة غير موجودة")?;
    if !svc.active {
        return Err("هذه الخدمة غير متاحة حالياً".into());
    }
    let user = db::get_user_by_id(st, user_id).await.ok_or("المستخدم غير موجود")?;
    if user.balance_egp < svc.price_egp {
        return Err(format!(
            "رصيدك غير كافٍ لطلب هذه الخدمة ({:.0} ج.م). اشحن محفظتك أولاً من صفحة المحفظة.",
            svc.price_egp
        ));
    }
    let id = db::uid();
    db::exec(
        st,
        "INSERT INTO orders (id, user_id, service_id, service_name, title, details, price_egp, status, progress, notes, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', 0, '', ?, ?)",
        &[
            s(&id), s(user_id), s(&svc.id), s(&svc.name), s(title), s(details),
            V::F(svc.price_egp), s(&db::now()), s(&db::now()),
        ],
    )
    .await?;
    db::credit_user(st, user_id, -svc.price_egp, "order", &format!("دفع طلب: {}", title)).await?;
    let order = get_order(st, &id).await.ok_or("failed to load order")?;
    db::add_notification(st, user_id, "تم استلام طلبك", &format!("طلب «{}» قيد المراجعة الآن، وسيبدأ الفريق بالتنفيذ بعد التأكيد.", title), "order").await;
    db::notify_admins(st, "طلب جديد", &format!("{} طلب خدمة «{}» بقيمة {:.0} ج.م", user.name, svc.name, svc.price_egp), "order").await;
    Ok(order)
}

pub async fn update_order(st: &St, id: &str, status: &str, progress: i64, notes: &str) -> Result<(), String> {
    let order = get_order(st, id).await.ok_or("الطلب غير موجود")?;
    let prev = order.status.clone();
    db::exec(
        st,
        "UPDATE orders SET status = ?, progress = ?, notes = ?, updated_at = ? WHERE id = ?",
        &[s(status), V::I(progress), s(notes), s(&db::now()), s(id)],
    )
    .await?;
    // refund on cancellation
    if status == "cancelled" && prev != "cancelled" {
        let _ = db::credit_user(st, &order.user_id, order.price_egp, "refund", &format!("استرجاع قيمة طلب: {}", order.title)).await;
        db::add_notification(st, &order.user_id, "تم إلغاء طلبك واسترجاع المبلغ", &format!("أُلغي طلب «{}» وأُعيد مبلغ {:.0} ج.م إلى محفظتك.", order.title, order.price_egp), "wallet").await;
    } else {
        db::add_notification(
            st,
            &order.user_id,
            "تحديث حالة طلبك",
            &format!("طلب «{}»: الحالة الآن «{}» — نسبة الإنجاز {}%", order.title, status_label(status), progress),
            "order",
        )
        .await;
    }
    Ok(())
}

pub fn status_label(s: &str) -> &'static str {
    match s {
        "pending" => "قيد المراجعة",
        "in_progress" => "جاري التنفيذ",
        "review" => "تحت المراجعة",
        "completed" => "مكتمل",
        "cancelled" => "ملغي",
        _ => "قيد المراجعة",
    }
}

// ---------------------------------------------------------------------------
// Rentals
// ---------------------------------------------------------------------------

#[derive(Clone, Serialize)]
pub struct Rental {
    pub id: String,
    pub project_id: String,
    pub project_name: String,
    pub user_id: String,
    pub months: i64,
    pub monthly_price_egp: f64,
    pub deposit_egp: f64,
    pub total_egp: f64,
    pub status: String,
    pub starts_at: String,
    pub ends_at: String,
    pub created_at: String,
}

fn map_rental(r: &[db::J]) -> Rental {
    Rental {
        id: j_s(&r[0]),
        project_id: j_s(&r[1]),
        project_name: j_s(&r[2]),
        user_id: j_s(&r[3]),
        months: j_i(&r[4]),
        monthly_price_egp: j_f(&r[5]),
        deposit_egp: j_f(&r[6]),
        total_egp: j_f(&r[7]),
        status: j_s(&r[8]),
        starts_at: j_s(&r[9]),
        ends_at: j_s(&r[10]),
        created_at: j_s(&r[11]),
    }
}

const RENTAL_COLS: &str =
    "SELECT id, project_id, project_name, user_id, months, monthly_price_egp, deposit_egp, total_egp, status, starts_at, ends_at, created_at FROM rentals";

pub async fn my_rentals(st: &St, user_id: &str) -> Vec<Rental> {
    db::q_rows(st, &format!("{RENTAL_COLS} WHERE user_id = ? ORDER BY created_at DESC LIMIT 100"), &[s(user_id)])
        .await
        .unwrap_or_default()
        .iter()
        .map(|r| map_rental(r))
        .collect()
}

pub async fn all_rentals(st: &St) -> Vec<Rental> {
    db::q_rows(st, &format!("{RENTAL_COLS} ORDER BY created_at DESC LIMIT 300"), &[])
        .await
        .unwrap_or_default()
        .iter()
        .map(|r| map_rental(r))
        .collect()
}

pub async fn get_rental(st: &St, id: &str) -> Option<Rental> {
    let row = db::q_row(st, &format!("{RENTAL_COLS} WHERE id = ?"), &[s(id)]).await.ok()??;
    Some(map_rental(&row))
}

pub async fn create_rental(st: &St, user_id: &str, project_id: &str, months: i64) -> Result<Rental, String> {
    let proj = get_rent_project(st, project_id).await.ok_or("المشروع غير موجود")?;
    if !proj.active {
        return Err("هذا المشروع غير متاح للاستئجار حالياً".into());
    }
    let months = months.clamp(1, 24);
    let user = db::get_user_by_id(st, user_id).await.ok_or("المستخدم غير موجود")?;
    let total = proj.monthly_price_egp * months as f64 + proj.deposit_egp;
    if user.balance_egp < total {
        return Err(format!(
            "تحتاج {:.0} ج.م (إيجار {} شهر + تأمين) ورصيدك {:.0} ج.م. اشحن محفظتك أولاً.",
            total, months, user.balance_egp
        ));
    }
    let id = db::uid();
    db::exec(
        st,
        "INSERT INTO rentals (id, project_id, project_name, user_id, months, monthly_price_egp, deposit_egp, total_egp, status, starts_at, ends_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', '', '', ?)",
        &[
            s(&id), s(&proj.id), s(&proj.name), s(user_id), V::I(months),
            V::F(proj.monthly_price_egp), V::F(proj.deposit_egp), V::F(total), s(&db::now()),
        ],
    )
    .await?;
    db::credit_user(st, user_id, -total, "rental", &format!("استئجار نظام {} لمدة {} شهر", proj.name, months)).await?;
    db::add_notification(st, user_id, "تم استلام طلب الاستئجار", &format!("طلب استئجار «{}» لمدة {} شهر قيد التأكيد، سنحضر بيانات الدخول للنسخة التجريبية عند التفعيل.", proj.name, months), "rental").await;
    db::notify_admins(st, "طلب استئجار جديد", &format!("{} طلب استئجار «{}» لمدة {} شهر بإجمالي {:.0} ج.م", user.name, proj.name, months, total), "rental").await;
    let rental = get_rental(st, &id).await.ok_or("failed to load rental")?;
    Ok(rental)
}

pub async fn update_rental(st: &St, id: &str, status: &str) -> Result<(), String> {
    let rental = get_rental(st, id).await.ok_or("عقد الإيجار غير موجود")?;
    let prev = rental.status.clone();
    let (starts_at, ends_at) = if status == "active" && prev != "active" {
        let now = chrono::Utc::now();
        let end = now + chrono::Duration::days(30 * rental.months);
        (
            now.to_rfc3339_opts(chrono::SecondsFormat::Secs, true),
            end.to_rfc3339_opts(chrono::SecondsFormat::Secs, true),
        )
    } else {
        (rental.starts_at.clone(), rental.ends_at.clone())
    };
    db::exec(
        st,
        "UPDATE rentals SET status = ?, starts_at = ?, ends_at = ? WHERE id = ?",
        &[s(status), s(&starts_at), s(&ends_at), s(id)],
    )
    .await?;
    if status == "cancelled" && prev != "cancelled" {
        let _ = db::credit_user(st, &rental.user_id, rental.total_egp, "refund", &format!("استرجاع قيمة استئجار: {}", rental.project_name)).await;
        db::add_notification(st, &rental.user_id, "أُلغي عقد الإيجار", &format!("أُلغي استئجار «{}» وأُعيد المبلغ إلى محفظتك.", rental.project_name), "wallet").await;
    } else if status != prev {
        db::add_notification(st, &rental.user_id, "تحديث عقد الإيجار", &format!("عقد استئجار «{}»: الحالة الآن «{}».", rental.project_name, status), "rental").await;
    }
    Ok(())
}

// ---------------------------------------------------------------------------
// Transactions / Notifications views
// ---------------------------------------------------------------------------

pub async fn transactions_for(st: &St, user_id: &str) -> Vec<serde_json::Value> {
    db::q_rows(
        st,
        "SELECT id, amount_egp, kind, note, created_at FROM transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT 100",
        &[s(user_id)],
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
        })
    })
    .collect()
}

pub async fn notifications_for(st: &St, user_id: &str) -> Vec<serde_json::Value> {
    db::q_rows(
        st,
        "SELECT id, user_id, title, body, kind, read, created_at FROM notifications WHERE user_id = ? OR user_id = '' ORDER BY created_at DESC LIMIT 60",
        &[s(user_id)],
    )
    .await
    .unwrap_or_default()
    .iter()
    .map(|r| {
        json!({
            "id": j_s(&r[0]),
            "title": j_s(&r[2]),
            "body": j_s(&r[3]),
            "kind": j_s(&r[4]),
            "read": j_i(&r[5]) == 1,
            "created_at": j_s(&r[6]),
        })
    })
    .collect()
}

// ---------------------------------------------------------------------------
// Seed data — Egyptian market demo content
// ---------------------------------------------------------------------------

pub async fn seed(st: &St) {
    let users_count = match db::q_row(st, "SELECT COUNT(*) FROM users", &[]).await {
        Ok(Some(r)) => j_i(&r[0]),
        _ => 0,
    };
    if users_count > 0 {
        println!("[db] seed skipped (data exists)");
        return;
    }
    println!("[db] seeding Egyptian demo data ...");

    // users
    let admin_hash = bcrypt_default("Admin@12345");
    let _ = db::create_user(st, "مدير المنصة", "admin@elmoorx.eg", &admin_hash, "admin", "+201000000001").await;
    let demo_hash = bcrypt_default("Demo@12345");
    let demo = db::create_user(st, "أحمد محمود", "demo@elmoorx.eg", &demo_hash, "user", "+201000000002").await;
    if let Some(demo) = &demo {
        let _ = db::credit_user(st, &demo.id, 5000.0, "topup", "شحن تجريبي للمحفظة (بوابة الدفع التجريبية)").await;
    }
    let client2 = db::create_user(st, "سارة عبد الرحمن", "sara@elmoorx.eg", &demo_hash, "user", "+201000000003").await;
    if let Some(c) = &client2 {
        let _ = db::credit_user(st, &c.id, 12000.0, "topup", "شحن تجريبي للمحفظة").await;
    }

    // services — Egyptian pricing
    let services: Vec<(String, String, String, String, f64, i64, Vec<&str>, bool, i64)> = vec![
        ("mobile-basic".into(), "تطبيق موبايل أساسي".into(), "تطبيق موبايل احترافي (Flutter) لنظامي أندرويد و iOS مع لوحة تحكم إدارية وربط بقاعدة البيانات وخدمة نشر على المتاجر.".into(), "mobile".into(), 45000.0, 30, vec!["كود مصدري كامل", "لوحة تحكم عربية", "نشر على المتاجر", "دعم 3 أشهر"], true, 1),
        ("mobile-pro".into(), "تطبيق موبايل متقدم".into(), "تطبيق متقدم بمدفوعات إلكترونية وإشعارات لحظية وخرائط وتقارير — مناسب لتطبيقات التوصيل والحجز والمتاجر.".into(), "mobile".into(), 90000.0, 45, vec!["بوابة دفع", "إشعارات لحظية", "خرائط GPS", "تقارير ذكية"], false, 2),
        ("web-corporate".into(), "موقع شركة احترافي".into(), "موقع تعريفي احترافي بتصميم حصري متجاوب مع جميع الأجهزة، محسن لمحركات البحث (SEO) ولوحة إدارة محتوى.".into(), "web".into(), 35000.0, 21, vec!["تصميم حصري", "SEO أساسي", "لوحة محتوى", "استضافة سنة"], true, 3),
        ("web-store".into(), "متجر إلكتروني متكامل".into(), "متجر إلكتروني كامل مع سلة شراء ومدفوعات (فوري / انستاباي / فيزا) وإدارة مخزون وفواتير وربط شركات الشحن.".into(), "web".into(), 55000.0, 30, vec!["مدفوعات مصرية", "إدارة مخزون", "ربط شحن", "تقارير مبيعات"], true, 4),
        ("web-system".into(), "نظام إدارة مخصص".into(), "نظام ويب مخصص لإدارة شركتك: موظفين، مخزون، عملاء، فواتير، صلاحيات — يُبنى حسب احتياجك بالكامل.".into(), "web".into(), 65000.0, 40, vec!["تحليل أعمال كامل", "صلاحيات متعددة", "تقارير Excel", "تدريب الفريق"], false, 5),
        ("landing".into(), "صفحة هبوط تسويقية".into(), "صفحة هبوط عالية التحويل لمنتجك أو حملتك مع نصوص تسويقية عربية احترافية وربط بالتحليلات.".into(), "web".into(), 7500.0, 7, vec!["تصميم جذاب", "نصوص تسويقية", "ربط Analytics", "تسليم سريع"], false, 6),
        ("uiux".into(), "تصميم UI/UX".into(), "تصميم واجهات وتجربة استخدام احترافية لتطبيقك أو موقعك مع نموذج تفاعلي (Prototype) ودليل هوية بصرية.".into(), "design".into(), 12000.0, 14, vec!["Figma كامل", "Prototype", "دليل هوية", "مراجعتان مجاناً"], false, 7),
        ("backend-api".into(), "خدمات API وخوادم".into(), "تطوير واجهات برمجية REST/GraphQL عالية الأداء بلغة Rust مع توثيق كامل ونشر على سيرفرات سحابية.".into(), "backend".into(), 40000.0, 25, vec!["Rust عالي الأداء", "توثيق OpenAPI", "أمان JWT", "نشر سحابي"], false, 8),
    ];
    for (slug, name, desc, cat, price, days, feats, popular, sort) in services {
        let _ = db::exec(
            st,
            "INSERT INTO services (id, slug, name, description, category, price_egp, delivery_days, features, popular, active, sort)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)",
            &[
                s(&db::uid()), s(&slug), s(&name), s(&desc), s(&cat), V::F(price), V::I(days),
                s(&serde_json::to_string(&feats).unwrap_or_default()),
                V::I(if popular { 1 } else { 0 }), V::I(sort),
            ],
        )
        .await;
    }

    // rent projects
    let rents: Vec<(String, String, String, String, f64, f64, &str)> = vec![
        ("نظام مطعم وتوصيل".into(), "نظام كامل لإدارة المطاعم: قوائم طعام، طلبات، توصيل بالسائقين، تقارير — جاهز للاستخدام فوراً مع علامتك التجارية.".into(), "مطاعم".into(), "Flutter + Next.js + Rust".into(), 4500.0, 20000.0, "store"),
        ("نظام إدارة عيادة".into(), "حجوزات المرضى، الملف الطبي، الفحوصات، الفواتير وتنبيهات المواعيد — مناسب للعيادات والمراكز الطبية.".into(), "صحة".into(), "Next.js + Rust".into(), 3800.0, 15000.0, "clinic"),
        ("متجر إلكتروني جاهز".into(), "متجر متكامل بواجهات عربية، مدفوعات مصرية، إدارة مخزون وشحن — استأجره وابدأ البيع اليوم.".into(), "تجارة".into(), "Next.js + Rust".into(), 5500.0, 25000.0, "cart"),
        ("نظام إدارة صالة رياضية".into(), "اشتراكات الأعضاء، الحصص، المدربين، حضور وتقارير — بواجهة موبايل للأعضاء.".into(), "رياضة".into(), "Flutter + Next.js".into(), 3200.0, 12000.0, "gym"),
        ("نظام مدارس ودروس".into(), "إدارة الطلاب والمراحل والحصص والدرجات وإشعارات أولياء الأمور لمدارس والسناتر.".into(), "تعليم".into(), "Next.js + Rust".into(), 6000.0, 22000.0, "school"),
        ("نظام حجز فنادق وشاليهات".into(), "إدارة الوحدات والحجوزات والأسعار الموسمية والمدفوعات مع محرك بحث داخلي.".into(), "سياحة".into(), "Next.js + Rust".into(), 7000.0, 28000.0, "hotel"),
    ];
    for (name, desc, cat, tech, monthly, deposit, icon) in rents {
        let _ = db::exec(
            st,
            "INSERT INTO rent_projects (id, name, description, category, tech, monthly_price_egp, deposit_egp, demo_url, icon, active)
             VALUES (?, ?, ?, ?, ?, ?, ?, '', ?, 1)",
            &[s(&db::uid()), s(&name), s(&desc), s(&cat), s(&tech), V::F(monthly), V::F(deposit), s(icon)],
        )
        .await;
    }

    // campaigns
    let campaigns: Vec<(String, String, f64, f64, String, String, i64, i64, i64)> = vec![
        ("حملة تطبيقات الموبايل — أغسطس".into(), "facebook".into(), 15000.0, 6200.0, "active".into(), "أصحاب الأعمال في القاهرة والجيزة".into(), 84200, 3120, 47),
        ("تأجير الأنظمة — انستجرام".into(), "instagram".into(), 8000.0, 2400.0, "active".into(), "أصحاب مطاعم وصيدليات".into(), 51300, 2260, 31),
        ("متاجر إلكترونية — جوجل".into(), "google".into(), 20000.0, 9800.0, "paused".into(), "كلمات: متجر الكتروني مصر".into(), 120500, 4890, 66),
    ];
    for (name, channel, budget, spent, status, target, imp, clicks, leads) in campaigns {
        let _ = db::exec(
            st,
            "INSERT INTO campaigns (id, name, channel, budget_egp, spent_egp, status, target, impressions, clicks, leads, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            &[s(&db::uid()), s(&name), s(&channel), V::F(budget), V::F(spent), s(&status), s(&target), V::I(imp), V::I(clicks), V::I(leads), s(&db::now())],
        )
        .await;
    }

    // sample orders & rentals for the demo user
    if let Some(demo) = &demo {
        let svc1 = get_service(st, "web-store").await;
        let svc2 = get_service(st, "landing").await;
        if let Some(sv) = svc1 {
            let _ = db::exec(
                st,
                "INSERT INTO orders (id, user_id, service_id, service_name, title, details, price_egp, status, progress, notes, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, 'in_progress', 65, 'بانتظار صور المنتجات من العميل', ?, ?)",
                &[s(&db::uid()), s(&demo.id), s(&sv.id), s(&sv.name), s("متجر إلكتروني لبيع الأدوات المنزلية"), s("متجر بواجهة عربية ومدفوعات فوري"), V::F(sv.price_egp), s(&db::now()), s(&db::now())],
            ).await;
        }
        if let Some(sv) = svc2 {
            let _ = db::exec(
                st,
                "INSERT INTO orders (id, user_id, service_id, service_name, title, details, price_egp, status, progress, notes, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, 'completed', 100, 'تم التسليم بنجاح', ?, ?)",
                &[s(&db::uid()), s(&demo.id), s(&sv.id), s(&sv.name), s("صفحة هبوط لحملة التخفيضات"), s("صفحة ترويجية لمنتج جديد"), V::F(sv.price_egp), s(&db::now()), s(&db::now())],
            ).await;
        }
        let proj = list_rent_projects(st, true).await.into_iter().next();
        if let Some(p) = proj {
            let total = p.monthly_price_egp * 3.0 + p.deposit_egp;
            let _ = db::exec(
                st,
                "INSERT INTO rentals (id, project_id, project_name, user_id, months, monthly_price_egp, deposit_egp, total_egp, status, starts_at, ends_at, created_at)
                 VALUES (?, ?, ?, ?, 3, ?, ?, ?, 'active', ?, ?, ?)",
                &[
                    s(&db::uid()), s(&p.id), s(&p.name), s(&demo.id),
                    V::F(p.monthly_price_egp), V::F(p.deposit_egp), V::F(total),
                    s(&db::now()), s(&db::now()), s(&db::now()),
                ],
            ).await;
        }
    }

    // notifications & welcome
    if let Some(demo) = &demo {
        db::add_notification(st, &demo.id, "تم تحديث حالة طلبك", "طلب «متجر إلكتروني لبيع الأدوات المنزلية»: الحالة الآن «جاري التنفيذ» — نسبة الإنجاز 65%", "order").await;
        db::add_notification(st, &demo.id, "عقد الإيجار مُفعّل", "تم تفعيل استئجار نظام المطعم لمدة 3 أشهر. بيانات الدخول التجريبية وصلتك على البريد.", "rental").await;
    }
    db::add_notification(st, "", "أهلاً بك في ElmoorX", "منصة ElmoorX تعمل الآن بنظام لحظي كامل: خدمات برمجة بأسعار مصرية، سوق تأجير الأنظمة، وجهاز تسويق متكامل.", "system").await;

    println!("[db] seed complete");
}

fn bcrypt_default(pw: &str) -> String {
    bcrypt::hash(pw, 4).unwrap_or_default()
}
