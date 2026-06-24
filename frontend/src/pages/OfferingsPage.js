import { useEffect, useState } from "react";
import Header from "../components/store/Header";
import OfferingCard from "../components/store/OfferingCard";
import { api } from "../lib/api";
import Footer from "../components/store/Footer";
import { useSiteContent } from "../context/SiteContentContext";

export default function OfferingsPage({ type }) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const { content } = useSiteContent();
  const endpoint = type === "session" ? "sessions" : "events";
  const title = type === "session" ? (content?.sessions_title || "Art therapy sessions") : (content?.events_title || "Events and workshops");
  const subtitle = type === "session" ? (content?.sessions_subtitle || "Online and offline sessions shaped around grounding, expression, and tactile making.") : (content?.events_subtitle || "Concrete art workshops, creative circles, and team experiences.");

  useEffect(() => { api.get(`/${endpoint}?active=true`).then((response) => setItems(response.data)); }, [endpoint]);
  const filtered = items.filter((item) => JSON.stringify(item).toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-[#F9F8F6]" data-testid={`${endpoint}-page`}>
      <Header />
      <main className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10">
        <div className="mb-10 grid gap-8 lg:grid-cols-[0.8fr_1fr]" data-testid={`${endpoint}-heading-block`}>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]" data-testid={`${endpoint}-eyebrow`}>{type === "session" ? "Therapy" : "Workshops"}</p>
            <h1 className="mt-3 font-heading text-4xl font-light text-[#2C2C2C] sm:text-5xl lg:text-6xl" data-testid={`${endpoint}-title`}>{title}</h1>
          </div>
          <p className="self-end text-base leading-8 text-[#5C5B57]" data-testid={`${endpoint}-subtitle`}>{subtitle}</p>
        </div>
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${title.toLowerCase()}`} className="mb-8 w-full border border-[#E5E4E0] bg-white px-4 py-3 outline-none focus:border-[#8C857B]" data-testid={`${endpoint}-search-input`} />
        <div className="grid gap-5" data-testid={`${endpoint}-list`}>
          {filtered.map((item) => <OfferingCard key={item.id} item={item} type={type} />)}
        </div>
      </main>
      <Footer />
    </div>
  );
}