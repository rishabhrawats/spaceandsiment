import { useEffect, useState } from "react";
import AdminLayout from "../components/admin/AdminLayout";
import { api, formatINR } from "../lib/api";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  useEffect(() => { api.get("/admin/dashboard").then((response) => setStats(response.data)); }, []);
  const cards = stats ? [
    ["Total orders", stats.total_orders], ["Revenue", formatINR(stats.total_revenue)], ["Pending orders", stats.pending_orders], ["Products", stats.products_count], ["Sessions", stats.upcoming_sessions], ["Events", stats.upcoming_events], ["Low stock", stats.low_stock_products],
  ] : [];
  return (
    <AdminLayout>
      <section data-testid="admin-dashboard-page">
        <p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]" data-testid="admin-dashboard-eyebrow">Overview</p>
        <h1 className="mt-3 font-heading text-4xl text-[#2C2C2C]" data-testid="admin-dashboard-title">Spaces and Siment studio control</h1>
        {!stats ? (
          <div className="mt-8 border border-[#E5E4E0] bg-[#F9F8F6] p-6 text-sm text-[#5C5B57]" data-testid="admin-dashboard-loading">Loading dashboard...</div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="admin-dashboard-stats-grid">
            {cards.map(([label, value]) => <div key={label} className="border border-[#E5E4E0] bg-[#F9F8F6] p-6" data-testid={`admin-dashboard-card-${label.toLowerCase().replaceAll(" ", "-")}`}><p className="text-sm text-[#5C5B57]" data-testid={`admin-dashboard-label-${label.toLowerCase().replaceAll(" ", "-")}`}>{label}</p><p className="mt-3 font-heading text-3xl text-[#2C2C2C]" data-testid={`admin-dashboard-value-${label.toLowerCase().replaceAll(" ", "-")}`}>{value}</p></div>)}
          </div>
        )}
      </section>
    </AdminLayout>
  );
}