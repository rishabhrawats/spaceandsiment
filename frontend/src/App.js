import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Navigate } from "react-router-dom";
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
import AdminLogin from "./pages/AdminLogin";
import AdminSiteEditor from "./pages/AdminSiteEditor";
import { CartProvider } from "./context/CartContext";
import { AdminAuthProvider, useAdminAuth } from "./context/AdminAuthContext";
import { SiteContentProvider } from "./context/SiteContentContext";

function ProtectedAdmin({ children }) {
  const { isAdmin } = useAdminAuth();
  return isAdmin ? children : <Navigate to="/admin/login" replace />;
}

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <AdminAuthProvider>
        <SiteContentProvider>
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
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<ProtectedAdmin><AdminDashboard /></ProtectedAdmin>} />
            <Route path="/admin/site-editor" element={<ProtectedAdmin><AdminSiteEditor /></ProtectedAdmin>} />
            <Route path="/admin/products" element={<ProtectedAdmin><AdminResourcePage type="products" /></ProtectedAdmin>} />
            <Route path="/admin/sessions" element={<ProtectedAdmin><AdminResourcePage type="sessions" /></ProtectedAdmin>} />
            <Route path="/admin/events" element={<ProtectedAdmin><AdminResourcePage type="events" /></ProtectedAdmin>} />
            <Route path="/admin/orders" element={<ProtectedAdmin><AdminOrders /></ProtectedAdmin>} />
          </Routes>
          <Toaster richColors position="bottom-right" duration={1800} />
        </CartProvider>
        </SiteContentProvider>
        </AdminAuthProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
