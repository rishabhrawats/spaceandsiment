import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import OfferingsPage from "./pages/OfferingsPage";
import SearchPage from "./pages/SearchPage";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderConfirmation from "./pages/OrderConfirmation";
import AdminDashboard from "./pages/AdminDashboard";
import AdminResourcePage from "./pages/AdminResourcePage";
import AdminOrders from "./pages/AdminOrders";
import { CartProvider } from "./context/CartContext";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <CartProvider>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/sessions" element={<OfferingsPage type="session" />} />
            <Route path="/events" element={<OfferingsPage type="event" />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order/:id" element={<OrderConfirmation />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/products" element={<AdminResourcePage type="products" />} />
            <Route path="/admin/sessions" element={<AdminResourcePage type="sessions" />} />
            <Route path="/admin/events" element={<AdminResourcePage type="events" />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
          </Routes>
          <Toaster richColors position="bottom-right" duration={1800} />
        </CartProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
