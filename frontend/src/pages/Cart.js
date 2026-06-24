import { Link } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import Header from "../components/store/Header";
import { useCart } from "../context/CartContext";
import { formatINR } from "../lib/api";
import Footer from "../components/store/Footer";

export default function Cart() {
  const { items, updateQuantity, removeItem, totals } = useCart();
  return (
    <div className="min-h-screen bg-[#F9F8F6]" data-testid="cart-page">
      <Header />
      <main className="mx-auto max-w-5xl px-5 py-14 sm:px-8">
        <h1 className="font-heading text-4xl text-[#2C2C2C]" data-testid="cart-title">Your cart</h1>
        {items.length === 0 ? (
          <div className="mt-10 border border-[#E5E4E0] bg-white p-8" data-testid="cart-empty-state">
            <p className="text-[#5C5B57]" data-testid="cart-empty-message">Your cart is quiet right now.</p>
            <Link to="/shop" className="mt-5 inline-block bg-[#8C857B] px-6 py-3 text-white" data-testid="cart-empty-shop-link">Shop collection</Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]" data-testid="cart-content">
            <div className="grid gap-4" data-testid="cart-items-list">
              {items.map((item) => (
                <div key={item.id} className="grid gap-4 border border-[#E5E4E0] bg-white p-4 sm:grid-cols-[96px_1fr_auto]" data-testid={`cart-item-${item.id}`}>
                  <img src={item.image} alt={item.name} className="aspect-square w-24 object-cover" data-testid={`cart-item-image-${item.id}`} />
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-[#8C857B]" data-testid={`cart-item-type-${item.id}`}>{item.item_type}</p>
                    <h2 className="font-heading text-xl text-[#2C2C2C]" data-testid={`cart-item-name-${item.id}`}>{item.name}</h2>
                    {item.booking_date && <p className="mt-1 text-sm text-[#5C5B57]" data-testid={`cart-item-date-${item.id}`}>{item.booking_date}</p>}
                    <p className="mt-2 text-sm text-[#5C5B57]" data-testid={`cart-item-price-${item.id}`}>{formatINR(item.price)}</p>
                  </div>
                  <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                    <div className="flex items-center border border-[#E5E4E0]" data-testid={`cart-item-quantity-control-${item.id}`}>
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-2" data-testid={`cart-item-decrease-button-${item.id}`}><Minus size={14} /></button>
                      <span className="px-3 text-sm" data-testid={`cart-item-quantity-${item.id}`}>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-2" data-testid={`cart-item-increase-button-${item.id}`}><Plus size={14} /></button>
                    </div>
                    <button onClick={() => removeItem(item.id)} className="p-2 text-[#A87068]" data-testid={`cart-item-remove-button-${item.id}`}><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
            <aside className="h-fit border border-[#E5E4E0] bg-white p-6" data-testid="cart-summary">
              <h2 className="font-heading text-2xl" data-testid="cart-summary-title">Summary</h2>
              <div className="mt-5 flex justify-between text-sm" data-testid="cart-summary-subtotal"><span>Subtotal</span><span>{formatINR(totals.subtotal)}</span></div>
              <div className="mt-3 flex justify-between border-t border-[#E5E4E0] pt-4 text-lg" data-testid="cart-summary-total"><span>Total</span><span>{formatINR(totals.total)}</span></div>
              <Link to="/checkout" className="mt-6 block bg-[#8C857B] px-6 py-3 text-center text-white" data-testid="cart-checkout-button">Checkout</Link>
            </aside>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}