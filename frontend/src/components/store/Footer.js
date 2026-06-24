import { Instagram, Mail, MapPin, Phone, Send } from "lucide-react";
import { Link } from "react-router-dom";
import { useSiteContent } from "../../context/SiteContentContext";

export default function Footer() {
  const { content } = useSiteContent();
  const c = content || {};
  return (
    <footer className="border-t border-[#E5E4E0] bg-[#EFEBE6]" data-testid="site-footer">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.2fr_0.8fr_0.8fr_1fr] lg:px-10">
        <div data-testid="footer-brand-block">
          <h2 className="font-heading text-2xl tracking-[0.08em] text-[#2C2C2C]" data-testid="footer-brand-title">{(c.brand_name || "Spaces and Siment").toUpperCase()}</h2>
          <p className="mt-4 max-w-sm text-sm leading-7 text-[#5C5B57]" data-testid="footer-brand-copy">{c.footer_description || "Handcrafted concrete objects, art therapy sessions, and mindful workshops for spaces that feel alive with character."}</p>
          <a href={c.instagram_url || "https://www.instagram.com/spaceandsiment/"} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm text-[#2C2C2C]" data-testid="footer-instagram-link"><Instagram size={16} /> Instagram</a>
        </div>
        <nav className="grid gap-3 text-sm" data-testid="footer-shop-nav">
          <p className="mb-2 text-xs uppercase tracking-[0.2em] text-[#8C857B]" data-testid="footer-shop-title">Explore</p>
          <Link to="/shop" data-testid="footer-shop-link">Shop</Link>
          <Link to="/sessions" data-testid="footer-sessions-link">Art Therapy</Link>
          <Link to="/events" data-testid="footer-events-link">Workshops</Link>
          <Link to="/cart" data-testid="footer-cart-link">Cart</Link>
        </nav>
        <div className="grid gap-3 text-sm text-[#5C5B57]" data-testid="footer-contact-block">
          <p className="mb-2 text-xs uppercase tracking-[0.2em] text-[#8C857B]" data-testid="footer-contact-title">Studio</p>
          <p className="inline-flex items-center gap-2" data-testid="footer-location"><MapPin size={15} /> {c.footer_location || "Mumbai / Offline by appointment"}</p>
          <p className="inline-flex items-center gap-2" data-testid="footer-phone"><Phone size={15} /> {c.footer_phone || "WhatsApp on request"}</p>
          <p className="inline-flex items-center gap-2" data-testid="footer-email"><Mail size={15} /> {c.footer_email || "hello@spacesandsiment.com"}</p>
        </div>
        <form className="space-y-4" data-testid="footer-newsletter-form">
          <p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]" data-testid="footer-newsletter-title">{c.newsletter_title || "Studio letters"}</p>
          <p className="text-sm leading-6 text-[#5C5B57]" data-testid="footer-newsletter-copy">{c.newsletter_copy || "New drops, art therapy dates, and workshop seats — sent gently."}</p>
          <div className="flex border border-[#D1C8B8] bg-white" data-testid="footer-newsletter-input-wrap">
            <input type="email" placeholder="Your email" className="min-w-0 flex-1 px-4 py-3 text-sm outline-none" data-testid="footer-newsletter-email-input" />
            <button type="button" className="bg-[#8C857B] px-4 text-white" data-testid="footer-newsletter-submit-button" aria-label="Subscribe"><Send size={16} /></button>
          </div>
        </form>
      </div>
      <div className="border-t border-[#D1C8B8]/60 px-5 py-5 text-center text-xs text-[#8A8984]" data-testid="footer-bottom">© {c.brand_name || "Spaces and Siment"}. Handmade with quiet variation.</div>
    </footer>
  );
}