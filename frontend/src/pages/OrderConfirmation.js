import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Header from "../components/store/Header";
import { api, formatINR } from "../lib/api";
import Footer from "../components/store/Footer";

export default function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  useEffect(() => { api.get(`/orders/${id}`).then((response) => setOrder(response.data)); }, [id]);
  return (
    <div className="min-h-screen bg-[#F9F8F6]" data-testid="order-confirmation-page">
      <Header />
      <main className="mx-auto max-w-4xl px-5 py-14 sm:px-8">
        {!order ? <p data-testid="order-confirmation-loading">Loading order...</p> : (
          <section className="border border-[#E5E4E0] bg-white p-8" data-testid="order-confirmation-card">
            <p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]" data-testid="order-confirmation-eyebrow">Thank you</p>
            <h1 className="mt-3 font-heading text-4xl text-[#2C2C2C]" data-testid="order-confirmation-title">Your order is confirmed.</h1>
            <div className="mt-8 grid gap-3 text-sm text-[#5C5B57]" data-testid="order-confirmation-meta">
              <p data-testid="order-confirmation-id"><span className="text-[#2C2C2C]">Order ID:</span> {order.id}</p>
              <p data-testid="order-confirmation-payment-status"><span className="text-[#2C2C2C]">Payment:</span> {order.payment_status}</p>
              <p data-testid="order-confirmation-order-status"><span className="text-[#2C2C2C]">Status:</span> {order.order_status}</p>
              <p data-testid="order-confirmation-customer"><span className="text-[#2C2C2C]">Customer:</span> {order.customer.name} · {order.customer.email}</p>
            </div>
            <div className="mt-8 border-t border-[#E5E4E0] pt-6" data-testid="order-confirmation-items">
              {order.items.map((item) => <div key={item.id} className="flex justify-between py-2 text-sm" data-testid={`order-confirmation-item-${item.id}`}><span>{item.name} × {item.quantity}</span><span>{formatINR(item.price * item.quantity)}</span></div>)}
              <div className="mt-4 flex justify-between border-t border-[#E5E4E0] pt-4 text-lg" data-testid="order-confirmation-total"><span>Total</span><span>{formatINR(order.total)}</span></div>
            </div>
            <Link to="/shop" className="mt-8 inline-block bg-[#8C857B] px-6 py-3 text-white" data-testid="order-confirmation-shop-link">Continue browsing</Link>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}