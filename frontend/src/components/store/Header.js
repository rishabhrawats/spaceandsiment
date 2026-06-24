import { Link, NavLink, useNavigate } from "react-router-dom";
import { Search, ShoppingBag, Menu, X } from "lucide-react";
import { useState } from "react";
import { useCart } from "../../context/CartContext";
import { useSiteContent } from "../../context/SiteContentContext";

const navItems = [
  ["/shop", "Shop"],
  ["/sessions", "Art Therapy"],
  ["/events", "Workshops"],
];

export default function Header() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const { totals } = useCart();
  const { content } = useSiteContent();
  const navigate = useNavigate();

  const submitSearch = (event) => {
    event.preventDefault();
    navigate(`/search?q=${encodeURIComponent(query)}`);
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E4E0]/70 bg-white/75 backdrop-blur-xl" data-testid="site-header">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-5 py-4 sm:px-8 lg:px-10">
        <Link to="/" className="mr-auto font-heading text-xl font-light tracking-[0.08em] text-[#2C2C2C]" data-testid="header-brand-link">
          {(content?.brand_name || "Spaces and Siment").toUpperCase()}
        </Link>
        <nav className="hidden items-center gap-7 md:flex" data-testid="desktop-navigation">
          {navItems.map(([href, label]) => (
            <NavLink key={href} to={href} className="text-sm text-[#5C5B57] transition-colors duration-300 hover:text-[#2C2C2C]" data-testid={`nav-${label.toLowerCase().replaceAll(" ", "-")}-link`}>
              {label}
            </NavLink>
          ))}
        </nav>
        <form onSubmit={submitSearch} className="hidden w-52 items-center gap-2 border border-[#E5E4E0] bg-[#F9F8F6] px-3 py-2 md:flex" data-testid="header-search-form">
          <Search size={16} strokeWidth={1.5} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search calm objects" className="w-full bg-transparent text-sm outline-none placeholder:text-[#8A8984]" data-testid="header-search-input" />
        </form>
        <Link to="/cart" className="relative p-2 text-[#2C2C2C] transition-transform duration-300 hover:-translate-y-0.5" data-testid="header-cart-link" aria-label="Open cart">
          <ShoppingBag size={21} strokeWidth={1.5} />
          <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-[#8C857B] text-[11px] text-white" data-testid="header-cart-count">{totals.count}</span>
        </Link>
        <button className="p-2 md:hidden" onClick={() => setOpen((value) => !value)} data-testid="mobile-menu-toggle-button" aria-label="Toggle menu">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && (
        <div className="border-t border-[#E5E4E0] bg-[#F9F8F6] px-5 py-5 md:hidden" data-testid="mobile-navigation-panel">
          <form onSubmit={submitSearch} className="mb-5 flex items-center gap-2 border border-[#E5E4E0] bg-white px-3 py-3" data-testid="mobile-search-form">
            <Search size={16} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products, sessions, events" className="w-full bg-transparent text-sm outline-none" data-testid="mobile-search-input" />
          </form>
          <nav className="grid gap-3" data-testid="mobile-navigation-links">
            {navItems.map(([href, label]) => (
              <NavLink key={href} to={href} onClick={() => setOpen(false)} className="py-2 text-[#2C2C2C]" data-testid={`mobile-nav-${label.toLowerCase().replaceAll(" ", "-")}-link`}>
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}