import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, CalendarHeart, Gift, Leaf, ShoppingBag } from "lucide-react";
import Header from "../components/store/Header";
import ProductCard from "../components/store/ProductCard";
import OfferingCard from "../components/store/OfferingCard";
import Footer from "../components/store/Footer";
import { api } from "../lib/api";
import { useEffect, useState } from "react";
import { useSiteContent } from "../context/SiteContentContext";

const fade = { initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } };

export default function Home() {
  const [products, setProducts] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [events, setEvents] = useState([]);
  const { content } = useSiteContent();
  const c = content || {};

  useEffect(() => {
    Promise.all([api.get("/products?available=true"), api.get("/sessions?active=true"), api.get("/events?active=true")]).then(([p, s, e]) => {
      setProducts(p.data.filter((item) => item.featured).slice(0, 4));
      setSessions(s.data.slice(0, 1));
      setEvents(e.data.slice(0, 1));
    });
  }, []);

  if (!content) {
    return (
      <div className="min-h-screen bg-[#F9F8F6]" data-testid="home-loading-page">
        <Header />
        <main className="mx-auto max-w-7xl px-5 py-20 text-sm text-[#5C5B57]" data-testid="home-loading-message">Loading Spaces and Siment...</main>
      </div>
    );
  }

  return (
    <div className="stone-texture min-h-screen" data-testid="home-page">
      <Header />
      <main>
        <div className="border-b border-[#E5E4E0] bg-[#EFEBE6] px-5 py-3 text-center text-xs uppercase tracking-[0.18em] text-[#5C5B57]" data-testid="home-announcement-bar">
          {c.announcement_text || "Corporate gifts · Art therapy dates · Online & offline workshops · Handmade in small batches"}
        </div>
        <section className="relative overflow-hidden bg-[#F9F8F6]" data-testid="home-hero-section">
          <div className="mx-auto grid max-w-[1500px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[0.92fr_1.08fr] lg:px-8">
            <motion.div {...fade} className="relative flex min-h-[680px] flex-col justify-end overflow-hidden bg-[#D1C8B8] p-7 sm:p-10 lg:p-14" data-testid="home-hero-editorial-panel">
              <img src={c.hero_main_image} alt="minimal handmade concrete vase in a calm studio" className="absolute inset-0 h-full w-full object-cover object-center opacity-95" data-testid="home-hero-main-image" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2C2C2C]/55 via-[#2C2C2C]/12 to-transparent" />
              <div className="relative max-w-2xl text-white">
                <p className="mb-5 text-xs font-semibold uppercase tracking-[0.22em]" data-testid="home-hero-eyebrow">{c.hero_eyebrow}</p>
                <h1 className="font-heading text-4xl font-light leading-[1.02] sm:text-5xl lg:text-6xl" data-testid="home-hero-title">{c.hero_title}</h1>
                <div className="mt-8 flex flex-wrap gap-3" data-testid="home-hero-actions">
                  <Link to="/shop" className="inline-flex items-center gap-2 bg-white px-7 py-4 text-sm text-[#2C2C2C] transition-colors duration-300 hover:bg-[#EFEBE6]" data-testid="home-shop-cta-button">{c.hero_primary_cta} <ArrowRight size={16} /></Link>
                  <Link to="/sessions" className="inline-flex items-center gap-2 border border-white/70 px-7 py-4 text-sm text-white transition-colors duration-300 hover:bg-white/15" data-testid="home-session-cta-button">{c.hero_secondary_cta}</Link>
                </div>
              </div>
            </motion.div>
            <motion.div {...fade} transition={{ ...fade.transition, delay: 0.15 }} className="grid gap-6 lg:grid-rows-[1fr_auto]" data-testid="home-hero-side-grid">
              <div className="overflow-hidden bg-[#EFEBE6]" data-testid="home-hero-side-image-panel"><img src={c.hero_side_image} alt="handmade bowl and craft tools" className="h-full min-h-[420px] w-full object-cover transition-transform duration-1000 hover:scale-105" data-testid="home-hero-side-image" /></div>
              <div className="grid gap-5 bg-white p-7 sm:grid-cols-[1fr_auto] sm:p-9" data-testid="home-hero-copy-card">
                <p className="max-w-xl text-base leading-8 text-[#5C5B57]" data-testid="home-hero-subtitle">{c.hero_subtitle}</p>
                <div className="grid grid-cols-3 gap-4 text-center sm:w-72" data-testid="home-hero-stats">
                  <p data-testid="home-stat-handmade"><span className="block font-heading text-3xl text-[#2C2C2C]">100%</span><span className="text-xs text-[#8A8984]">Handmade</span></p>
                  <p data-testid="home-stat-modes"><span className="block font-heading text-3xl text-[#2C2C2C]">2</span><span className="text-xs text-[#8A8984]">Modes</span></p>
                  <p data-testid="home-stat-calm"><span className="block font-heading text-3xl text-[#2C2C2C]">Calm</span><span className="text-xs text-[#8A8984]">Practice</span></p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10" data-testid="home-feature-strip">
          <div className="grid gap-4 md:grid-cols-3">
            {[[ShoppingBag, c.feature_1_title, c.feature_1_text], [CalendarHeart, c.feature_2_title, c.feature_2_text], [Gift, c.feature_3_title, c.feature_3_text]].map(([Icon, title, text]) => (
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
              <p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]" data-testid="home-products-eyebrow">{c.featured_products_eyebrow}</p>
              <h2 className="mt-3 font-heading text-3xl text-[#2C2C2C] sm:text-4xl" data-testid="home-products-title">{c.featured_products_title}</h2>
            </div>
            <Link to="/shop" className="inline-flex items-center gap-2 text-sm text-[#2C2C2C]" data-testid="home-view-shop-link">View all <ArrowRight size={15} /></Link>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4" data-testid="home-product-grid">
            {products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        </section>

        <section className="bg-white px-5 py-20 sm:px-8 lg:px-10" data-testid="home-founder-section">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="grid grid-cols-2 gap-4" data-testid="home-founder-image-grid">
              <img src={c.founder_image_one} alt="minimal plant and concrete planter" className="mt-12 aspect-[3/4] w-full object-cover" data-testid="home-founder-image-one" />
              <img src={c.founder_image_two} alt="hands making art in a calm workshop" className="aspect-[3/4] w-full object-cover" data-testid="home-founder-image-two" />
            </div>
            <div className="flex flex-col justify-center" data-testid="home-founder-copy-block">
              <p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]" data-testid="home-founder-eyebrow">{c.founder_eyebrow}</p>
              <h2 className="mt-4 font-heading text-4xl font-light leading-tight text-[#2C2C2C] sm:text-5xl" data-testid="home-founder-title">{c.founder_title}</h2>
              <p className="mt-7 text-base leading-8 text-[#5C5B57]" data-testid="home-founder-body">{c.founder_body}</p>
              <p className="mt-5 text-base leading-8 text-[#5C5B57]" data-testid="home-founder-body-two">{c.founder_body_two}</p>
              <Link to="/events" className="mt-8 inline-flex w-fit items-center gap-2 bg-[#8C857B] px-7 py-4 text-sm text-white" data-testid="home-founder-workshop-link">Explore workshops <ArrowRight size={16} /></Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10" data-testid="home-offerings-section">
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]" data-testid="home-session-eyebrow">{c.offerings_eyebrow}</p>
              <h2 className="mt-3 font-heading text-3xl text-[#2C2C2C] sm:text-4xl" data-testid="home-session-title">{c.offerings_title}</h2>
            </div>
            <div className="grid gap-5">
              {sessions.map((session) => <OfferingCard key={session.id} item={session} type="session" />)}
              {events.map((event) => <OfferingCard key={event.id} item={event} type="event" />)}
            </div>
          </div>
        </section>

        <section className="bg-[#EFEBE6] px-5 py-20 sm:px-8 lg:px-10" data-testid="home-story-section">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1fr]">
            <div className="flex items-start gap-3" data-testid="home-story-icon-row"><Leaf className="text-[#8C857B]" size={26} /><p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]">{c.story_eyebrow}</p></div>
            <p className="font-heading text-3xl font-light leading-snug text-[#2C2C2C] sm:text-4xl" data-testid="home-story-text">{c.story_text}</p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10" data-testid="home-collection-tiles-section">
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]" data-testid="home-tiles-eyebrow">{c.tiles_eyebrow}</p>
              <h2 className="mt-3 font-heading text-4xl font-light text-[#2C2C2C]" data-testid="home-tiles-title">{c.tiles_title}</h2>
            </div>
          </div>
          <div className="grid gap-5 md:grid-cols-3" data-testid="home-collection-tiles-grid">
            {[
              [c.tile_1_title, c.tile_1_label, "/shop", c.tile_1_image],
              [c.tile_2_title, c.tile_2_label, "/sessions", c.tile_2_image],
              [c.tile_3_title, c.tile_3_label, "/events", c.tile_3_image],
            ].map(([title, label, href, image]) => (
              <Link key={title} to={href} className="group relative min-h-[420px] overflow-hidden bg-[#D1C8B8]" data-testid={`home-tile-${label.toLowerCase().replaceAll(" ", "-")}`}>
                <img src={image} alt={title} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" data-testid={`home-tile-image-${label.toLowerCase().replaceAll(" ", "-")}`} />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2C2C2C]/60 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-7 text-white">
                  <h3 className="font-heading text-3xl font-light" data-testid={`home-tile-title-${label.toLowerCase().replaceAll(" ", "-")}`}>{title}</h3>
                  <p className="mt-4 inline-flex items-center gap-2 text-sm" data-testid={`home-tile-link-${label.toLowerCase().replaceAll(" ", "-")}`}>{label} <ArrowRight size={15} /></p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}