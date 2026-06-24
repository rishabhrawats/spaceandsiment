import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/store/Header";
import { useCart } from "../context/CartContext";
import { api, formatINR } from "../lib/api";
import { toast } from "sonner";
import Footer from "../components/store/Footer";

export default function Checkout() {
  const { items, totals, clearCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [customer, setCustomer] = useState({ name: "", email: "", phone: "", address: "", city: "", pincode: "" });

  const change = (key, value) => setCustomer((current) => ({ ...current, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!items.length) return toast.error("Your cart is empty");
    setLoading(true);
    try {
      const orderResponse = await api.post("/checkout", { customer, items, notes: "Website checkout" });
      const mockOrder = await api.post("/payments/create-mock-order", { order_id: orderResponse.data.id });
      await api.post("/payments/verify-mock-payment", { order_id: orderResponse.data.id, mock_payment_id: mockOrder.data.mock_payment_id });
      toast.success("Mock Razorpay payment completed");
      clearCart();
      navigate(`/order/${orderResponse.data.id}`);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Checkout failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F8F6]" data-testid="checkout-page">
      <Header />
      <main className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_360px]">
        <form onSubmit={submit} className="border border-[#E5E4E0] bg-white p-6 sm:p-8" data-testid="checkout-form">
          <p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]" data-testid="checkout-eyebrow">Secure demo checkout</p>
          <h1 className="mt-3 font-heading text-4xl text-[#2C2C2C]" data-testid="checkout-title">Complete your order</h1>
          <p className="mt-3 bg-[#EFEBE6] p-4 text-sm text-[#5C5B57]" data-testid="checkout-mock-payment-note">Razorpay is currently in MOCKED demo mode. No real payment will be charged.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2" data-testid="checkout-customer-fields">
            {[
              ["name", "Full name", "text"], ["email", "Email", "email"], ["phone", "Phone", "tel"], ["address", "Shipping address", "text"], ["city", "City", "text"], ["pincode", "Pincode", "text"],
            ].map(([key, label, type]) => (
              <label key={key} className={key === "address" ? "sm:col-span-2" : ""} data-testid={`checkout-${key}-label`}>
                <span className="mb-1 block text-sm text-[#5C5B57]">{label}</span>
                <input type={type} required={["name", "email", "phone"].includes(key)} value={customer[key]} onChange={(event) => change(key, event.target.value)} className="w-full border border-[#E5E4E0] px-4 py-3 outline-none focus:border-[#8C857B]" data-testid={`checkout-${key}-input`} />
              </label>
            ))}
          </div>
          <button disabled={loading} className="mt-8 bg-[#8C857B] px-7 py-4 text-white disabled:opacity-60" data-testid="checkout-pay-button">{loading ? "Processing calm payment..." : `Pay ${formatINR(totals.total)} with Mock Razorpay`}</button>
        </form>
        <aside className="h-fit border border-[#E5E4E0] bg-white p-6" data-testid="checkout-summary">
          <h2 className="font-heading text-2xl" data-testid="checkout-summary-title">Order summary</h2>
          <div className="mt-5 grid gap-4" data-testid="checkout-summary-items">
            {items.map((item) => <div key={item.id} className="flex justify-between gap-4 text-sm" data-testid={`checkout-summary-item-${item.id}`}><span>{item.name} × {item.quantity}</span><span>{formatINR(item.price * item.quantity)}</span></div>)}
          </div>
          <div className="mt-5 flex justify-between border-t border-[#E5E4E0] pt-4" data-testid="checkout-summary-total"><span>Total</span><span>{formatINR(totals.total)}</span></div>
        </aside>
      </main>
      <Footer />
    </div>
  );
}