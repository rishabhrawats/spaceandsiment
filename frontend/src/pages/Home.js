import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, CalendarHeart, Gift, Leaf, ShoppingBag } from "lucide-react";
import Header from "../components/store/Header";
import ProductCard from "../components/store/ProductCard";
import OfferingCard from "../components/store/OfferingCard";
import { api } from "../lib/api";
import { useEffect, useState } from "react";

const fade = { initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } };

export default function Home() {
  const [products, setProducts] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    Promise.all([api.get("/products?available=true"), api.get("/sessions?active=true"), api.get("/events?active=true")]).then(([p, s, e]) => {
      setProducts(p.data.filter((item) => item.featured).slice(0, 4));
      setSessions(s.data.slice(0, 1));
      setEvents(e.data.slice(0, 1));
    });
  }, []);

  return (
    <div className="stone-texture min-h-screen" data-testid="home-page">
      <Header />
      <main>
        <section className="relative overflow-hidden" data-testid="home-hero-section">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1fr_0.88fr] lg:px-10 lg:py-24">
            <motion.div {...fade} className="flex flex-col justify-center">
              <p className="mb-6 text-xs font-semibold uppercase tracking-[0.22em] text-[#8C857B]" data-testid="home-hero-eyebrow">Handcast concrete · art therapy · workshops</p>
              <h1 className="max-w-4xl font-heading text-4xl font-light leading-[1.05] text-[#2C2C2C] sm:text-5xl lg:text-6xl" data-testid="home-hero-title">Handcrafted concrete objects and mindful art experiences.</h1>
              <p className="mt-7 max-w-2xl text-base leading-8 text-[#5C5B57]" data-testid="home-hero-subtitle">Space & Siment creates tactile cement pieces, corporate gifts, calming art therapy dates, and slow workshops for people who want to make room for presence.</p>
              <div className="mt-9 flex flex-wrap gap-3" data-testid="home-hero-actions">
                <Link to="/shop" className="inline-flex items-center gap-2 bg-[#8C857B] px-7 py-4 text-sm text-white transition-colors duration-300 hover:bg-[#70695F]" data-testid="home-shop-cta-button">Shop Collection <ArrowRight size={16} /></Link>
                <Link to="/sessions" className="inline-flex items-center gap-2 border border-[#D1C8B8] bg-white/50 px-7 py-4 text-sm text-[#2C2C2C] transition-colors duration-300 hover:bg-white" data-testid="home-session-cta-button">Book Art Therapy</Link>
              </div>
            </motion.div>
            <motion.div {...fade} transition={{ ...fade.transition, delay: 0.15 }} className="relative min-h-[420px] overflow-hidden bg-[#EFEBE6]" data-testid="home-hero-image-panel">
              <img src="https://images.unsplash.com/photo-1780362507744-f1a414af6c36?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85" alt="minimal calm studio corner with plant and textured wall" className="breathing-image h-full min-h-[420px] w-full object-cover" data-testid="home-hero-image" />
              <div className="absolute bottom-5 left-5 bg-white/80 px-5 py-4 backdrop-blur" data-testid="home-hero-badge">
                <p className="text-xs uppercase tracking-[0.18em] text-[#8C857B]">Studio note</p>
                <p className="mt-1 text-sm text-[#2C2C2C]">Each piece carries quiet variations.</p>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10" data-testid="home-feature-strip">
          <div className="grid gap-4 md:grid-cols-3">
            {[[ShoppingBag, "Concrete Objects", "Trays, planters, coasters, candle holders and desk sets."], [CalendarHeart, "Therapy Sessions", "Online and offline sessions for grounding through making."], [Gift, "Corporate Gifting", "Small-batch tactile gifts for teams, events and clients."]].map(([Icon, title, text]) => (
              <div key={title} className="border border-[#E5E4E0] bg-white/65 p-7" data-testid={`home-feature-${title.toLowerCase().replaceAll(" ", "-")}`}>
                <Icon size={24} strokeWidth={1.5} className="text-[#8C857B]" />
                <h2 className="mt-5 font-heading text-2xl text-[#2C2C2C]" data-testid={`home-feature-title-${title.toLowerCase().replaceAll(" ", "-")}`}>{title}</h2>
                <p className="mt-2 text-sm leading-6 text-[#5C5B57]" data-testid={`home-feature-text-${title.toLowerCase().replaceAll(" ", "-")}`}>{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10" data-testid="home-featured-products-section">
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]" data-testid="home-products-eyebrow">Featured collection</p>
              <h2 className="mt-3 font-heading text-3xl text-[#2C2C2C] sm:text-4xl" data-testid="home-products-title">Objects for everyday rituals</h2>
            </div>
            <Link to="/shop" className="inline-flex items-center gap-2 text-sm text-[#2C2C2C]" data-testid="home-view-shop-link">View all <ArrowRight size={15} /></Link>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4" data-testid="home-product-grid">
            {products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10" data-testid="home-offerings-section">
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]" data-testid="home-session-eyebrow">Make with presence</p>
              <h2 className="mt-3 font-heading text-3xl text-[#2C2C2C] sm:text-4xl" data-testid="home-session-title">Art therapy and workshop seats</h2>
            </div>
            <div className="grid gap-5">
              {sessions.map((session) => <OfferingCard key={session.id} item={session} type="session" />)}
              {events.map((event) => <OfferingCard key={event.id} item={event} type="event" />)}
            </div>
          </div>
        </section>

        <section className="bg-[#EFEBE6] px-5 py-20 sm:px-8 lg:px-10" data-testid="home-story-section">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1fr]">
            <div className="flex items-start gap-3" data-testid="home-story-icon-row"><Leaf className="text-[#8C857B]" size={26} /><p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]">Space for hands, breath and texture</p></div>
            <p className="font-heading text-3xl font-light leading-snug text-[#2C2C2C] sm:text-4xl" data-testid="home-story-text">Every tray, coaster, planter and workshop is shaped as a pause — a way to hold tiny things, gather people, and turn raw cement into something personal.</p>
          </div>
        </section>
      </main>
    </div>
  );
}