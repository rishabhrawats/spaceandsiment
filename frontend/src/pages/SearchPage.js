import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Header from "../components/store/Header";
import ProductCard from "../components/store/ProductCard";
import OfferingCard from "../components/store/OfferingCard";
import { api } from "../lib/api";
import Footer from "../components/store/Footer";

export default function SearchPage() {
  const [params] = useSearchParams();
  const query = params.get("q") || "";
  const [results, setResults] = useState({ products: [], sessions: [], events: [] });

  useEffect(() => { api.get(`/catalog/search?q=${encodeURIComponent(query)}`).then((response) => setResults(response.data)); }, [query]);
  const total = results.products.length + results.sessions.length + results.events.length;

  return (
    <div className="min-h-screen bg-[#F9F8F6]" data-testid="search-page">
      <Header />
      <main className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10">
        <p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]" data-testid="search-eyebrow">Search</p>
        <h1 className="mt-3 font-heading text-4xl text-[#2C2C2C]" data-testid="search-title">Results for “{query}”</h1>
        <p className="mt-3 text-sm text-[#5C5B57]" data-testid="search-results-count">{total} matching items</p>
        {total === 0 && <Link to="/shop" className="mt-8 inline-block bg-[#8C857B] px-6 py-3 text-white" data-testid="search-empty-shop-link">Browse shop</Link>}
        {results.products.length > 0 && <section className="mt-12" data-testid="search-products-section"><h2 className="mb-6 font-heading text-3xl" data-testid="search-products-title">Products</h2><div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{results.products.map((product) => <ProductCard key={product.id} product={product} />)}</div></section>}
        {results.sessions.length > 0 && <section className="mt-12" data-testid="search-sessions-section"><h2 className="mb-6 font-heading text-3xl" data-testid="search-sessions-title">Sessions</h2><div className="grid gap-5">{results.sessions.map((session) => <OfferingCard key={session.id} item={session} type="session" />)}</div></section>}
        {results.events.length > 0 && <section className="mt-12" data-testid="search-events-section"><h2 className="mb-6 font-heading text-3xl" data-testid="search-events-title">Workshops</h2><div className="grid gap-5">{results.events.map((event) => <OfferingCard key={event.id} item={event} type="event" />)}</div></section>}
      </main>
      <Footer />
    </div>
  );
}