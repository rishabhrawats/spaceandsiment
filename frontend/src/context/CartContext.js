import React, { createContext, useContext, useMemo, useState } from "react";
import { toast } from "sonner";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  const addItem = (item) => {
    setItems((current) => {
      const found = current.find((entry) => entry.item_id === item.item_id && entry.item_type === item.item_type && entry.booking_date === item.booking_date);
      if (found) {
        return current.map((entry) => (entry.id === found.id ? { ...entry, quantity: entry.quantity + (item.quantity || 1) } : entry));
      }
      return [...current, { ...item, id: `${item.item_type}-${item.item_id}-${Date.now()}`, quantity: item.quantity || 1 }];
    });
    toast.success(`${item.name} added to cart`);
  };

  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) return removeItem(id);
    setItems((current) => current.map((item) => (item.id === id ? { ...item, quantity } : item)));
  };

  const removeItem = (id) => setItems((current) => current.filter((item) => item.id !== id));
  const clearCart = () => setItems([]);

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return { subtotal, total: subtotal, count: items.reduce((sum, item) => sum + item.quantity, 0) };
  }, [items]);

  return <CartContext.Provider value={{ items, addItem, updateQuantity, removeItem, clearCart, totals }}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);