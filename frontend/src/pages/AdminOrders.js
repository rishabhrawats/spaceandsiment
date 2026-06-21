import { useEffect, useState } from "react";
import AdminLayout from "../components/admin/AdminLayout";
import { api, formatINR } from "../lib/api";
import { toast } from "sonner";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const load = async () => setOrders((await api.get(`/admin/orders?search=${encodeURIComponent(search)}`)).data);
  useEffect(() => { load(); }, []);
  const update = async (id, key, value) => { await api.put(`/admin/orders/${id}/status`, { [key]: value }); toast.success("Order updated"); load(); };
  return (
    <AdminLayout>
      <section data-testid="admin-orders-page">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]" data-testid="admin-orders-eyebrow">Orders</p><h1 className="mt-3 font-heading text-4xl" data-testid="admin-orders-title">Customer orders</h1></div>
          <form onSubmit={(event) => { event.preventDefault(); load(); }} className="flex gap-2" data-testid="admin-orders-search-form"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search orders" className="border border-[#E5E4E0] px-4 py-3" data-testid="admin-orders-search-input" /><button className="bg-[#8C857B] px-5 py-3 text-white" data-testid="admin-orders-search-button">Search</button></form>
        </div>
        <div className="grid gap-4" data-testid="admin-orders-list">
          {orders.map((order) => <article key={order.id} className="border border-[#E5E4E0] bg-[#F9F8F6] p-5" data-testid={`admin-order-row-${order.id}`}>
            <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
              <div><h2 className="font-heading text-xl" data-testid={`admin-order-id-${order.id}`}>{order.id}</h2><p className="mt-1 text-sm text-[#5C5B57]" data-testid={`admin-order-customer-${order.id}`}>{order.customer.name} · {order.customer.email} · {formatINR(order.total)}</p><p className="mt-2 text-sm text-[#5C5B57]" data-testid={`admin-order-items-${order.id}`}>{order.items.map((item) => item.name).join(", ")}</p></div>
              <div className="flex flex-wrap gap-2">
                <select value={order.order_status} onChange={(event) => update(order.id, "order_status", event.target.value)} className="border border-[#E5E4E0] bg-white px-3 py-2" data-testid={`admin-order-status-select-${order.id}`}><option>pending</option><option>confirmed</option><option>packed</option><option>shipped</option><option>completed</option><option>cancelled</option></select>
                <select value={order.payment_status} onChange={(event) => update(order.id, "payment_status", event.target.value)} className="border border-[#E5E4E0] bg-white px-3 py-2" data-testid={`admin-payment-status-select-${order.id}`}><option>pending</option><option>mocked_paid</option><option>paid</option><option>failed</option><option>refunded</option></select>
              </div>
            </div>
          </article>)}
        </div>
      </section>
    </AdminLayout>
  );
}