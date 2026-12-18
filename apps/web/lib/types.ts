export interface User {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  balance_egp: number;
  status: "active" | "suspended";
  phone: string;
  created_at: string;
}

export interface Service {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  price_egp: number;
  delivery_days: number;
  features: string[];
  popular: boolean;
  active: boolean;
  sort: number;
}

export interface RentProject {
  id: string;
  name: string;
  description: string;
  category: string;
  tech: string;
  monthly_price_egp: number;
  deposit_egp: number;
  demo_url: string;
  icon: string;
  active: boolean;
}

export interface Order {
  id: string;
  user_id: string;
  service_id: string;
  service_name: string;
  title: string;
  details: string;
  price_egp: number;
  status: "pending" | "in_progress" | "review" | "completed" | "cancelled";
  progress: number;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface Rental {
  id: string;
  project_id: string;
  project_name: string;
  user_id: string;
  months: number;
  monthly_price_egp: number;
  deposit_egp: number;
  total_egp: number;
  status: "pending" | "active" | "ended" | "cancelled";
  starts_at: string;
  ends_at: string;
  created_at: string;
}

export interface Tx {
  id: string;
  amount_egp: number;
  kind: string;
  note: string;
  created_at: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  kind: string;
  read: boolean;
  created_at: string;
}

export interface Campaign {
  id: string;
  name: string;
  channel: string;
  budget_egp: number;
  spent_egp: number;
  status: string;
  target: string;
  impressions: number;
  clicks: number;
  leads: number;
  created_at: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  status: string;
  created_at: string;
}

export interface MessageItem {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  status: string;
  created_at: string;
}

export interface RenderService {
  id: string;
  name: string;
  type: string;
  plan: string;
  repo: string;
  branch: string;
  root_dir: string;
  suspended: string;
  updated_at: string;
  dashboard_url: string;
  slug: string;
}

export interface RenderDeploy {
  id: string;
  status: string;
  commit: { id: string; message: string; created_at: string };
  created_at: string;
  updated_at: string;
}
