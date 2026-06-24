import { NavLink } from "react-router-dom";
import { BarChart3, Boxes, CalendarDays, FilePenLine, LogOut, Package, ReceiptText } from "lucide-react";
import { useAdminAuth } from "../../context/AdminAuthContext";

const links = [
  ["/admin", "Dashboard", BarChart3],
  ["/admin/site-editor", "Website Editor", FilePenLine],
  ["/admin/products", "Products", Package],
  ["/admin/sessions", "Sessions", CalendarDays],
  ["/admin/events", "Events", Boxes],
  ["/admin/orders", "Orders", ReceiptText],
];

const testIdLabel = (label) => label.toLowerCase().replaceAll(" ", "-");

export default function AdminLayout({ children }) {
  const { email, logout } = useAdminAuth();
  return (
    <div className="min-h-screen bg-[#F4F3F0]" data-testid="admin-layout">
      <div className="mx-auto grid max-w-7xl gap-0 px-4 py-6 lg:grid-cols-[240px_1fr]">
        <aside className="mb-5 border border-[#E5E4E0] bg-[#F9F8F6] p-4 lg:mb-0" data-testid="admin-sidebar">
          <p className="mb-6 font-heading text-lg tracking-[0.08em] text-[#2C2C2C]" data-testid="admin-sidebar-brand">SPACES & SIMENT ADMIN</p>
          <p className="mb-4 break-all text-xs text-[#8A8984]" data-testid="admin-sidebar-email">{email}</p>
          <nav className="grid gap-2" data-testid="admin-sidebar-nav">
            {links.map(([href, label, Icon]) => (
              <NavLink key={href} to={href} end={href === "/admin"} className={({ isActive }) => `flex items-center gap-3 px-3 py-3 text-sm transition-colors ${isActive ? "bg-[#8C857B] text-white" : "text-[#5C5B57] hover:bg-white"}`} data-testid={`admin-sidebar-${testIdLabel(label)}-link`}>
                <Icon size={17} strokeWidth={1.5} /> {label}
              </NavLink>
            ))}
          </nav>
          <button onClick={logout} className="mt-6 flex w-full items-center gap-3 border border-[#E5E4E0] bg-white px-3 py-3 text-sm text-[#5C5B57]" data-testid="admin-logout-button"><LogOut size={16} /> Logout</button>
        </aside>
        <main className="border border-l-0 border-[#E5E4E0] bg-white p-5 sm:p-8" data-testid="admin-main-content">{children}</main>
      </div>
    </div>
  );
}