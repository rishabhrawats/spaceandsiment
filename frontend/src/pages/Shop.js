import { useEffect, useMemo, useState } from "react";
import Header from "../components/store/Header";
import ProductCard from "../components/store/ProductCard";
import { api } from "../lib/api";
import Footer from "../components/store/Footer";
import { useSiteContent } from "../context/SiteContentContext";

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const { content } = useSiteContent();

  useEffect(() => { api.get("/products?available=true").then((response) => setProducts(response.data)); }, []);
  const categories = useMemo(() => ["All", ...new Set(products.map((product) => product.category))], [products]);
  const filtered = products.filter((product) => {
    const matchesSearch = [product.name, product.category, product.description, product.material].join(" ").toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (category === "All" || product.category === category);
  });

  return (
    <div className="min-h-screen bg-[#F9F8F6]" data-testid="shop-page">
      <Header />
      <main className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10">
        <div className="mb-10 max-w-3xl" data-testid="shop-heading-block">
          <p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]" data-testid="shop-eyebrow">{content?.shop_eyebrow || "Shop"}</p>
          <h1 className="mt-3 font-heading text-4xl font-light text-[#2C2C2C] sm:text-5xl lg:text-6xl" data-testid="shop-title">{content?.shop_title || "Concrete pieces with a quiet presence."}</h1>
        </div>
        <div className="mb-10 grid gap-4 border-y border-[#E5E4E0] py-5 md:grid-cols-[1fr_auto]" data-testid="shop-filter-bar">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by product, category, material" className="border border-[#E5E4E0] bg-white px-4 py-3 outline-none focus:border-[#8C857B]" data-testid="shop-search-input" />
          <select value={category} onChange={(event) => setCategory(event.target.value)} className="border border-[#E5E4E0] bg-white px-4 py-3 outline-none" data-testid="shop-category-select">
            {categories.map((entry) => <option key={entry} value={entry}>{entry}</option>)}
          </select>
        </div>
        <p className="mb-6 text-sm text-[#5C5B57]" data-testid="shop-results-count">{filtered.length} pieces found</p>
        <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" data-testid="shop-product-grid">
          {filtered.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </main>
      <Footer />
    </div>
  );
}