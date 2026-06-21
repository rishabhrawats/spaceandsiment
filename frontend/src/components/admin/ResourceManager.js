import { useEffect, useMemo, useState } from "react";
import { Edit3, Plus, Save, Trash2, X } from "lucide-react";
import { api, formatINR } from "../../lib/api";
import { toast } from "sonner";

const defaults = {
  products: { name: "", slug: "", category: "Trays", description: "", price: 0, images: [""], dimensions: "", material: "Handcast concrete", care_instructions: "Wipe gently with a dry cloth.", stock_quantity: 0, featured: false, available: true },
  sessions: { title: "", description: "", mode: "offline", duration: "90 minutes", price: 0, available_dates: ["2026-02-20"], capacity: 1, active: true, image: "" },
  events: { title: "", description: "", date: "2026-03-20", time: "11:00 AM", location: "Space & Siment Studio", mode: "offline", price: 0, capacity: 8, booked_seats: 0, active: true, image: "" },
};

const labels = { products: "Products", sessions: "Sessions", events: "Events" };

export default function ResourceManager({ type }) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(defaults[type]);

  const endpoint = type;
  const nameKey = type === "products" ? "name" : "title";

  const load = async () => {
    const response = await api.get(`/${endpoint}`);
    setItems(response.data);
  };

  useEffect(() => { load(); setEditing(null); setForm(defaults[type]); }, [type]);

  const filtered = useMemo(() => items.filter((item) => JSON.stringify(item).toLowerCase().includes(search.toLowerCase())), [items, search]);

  const change = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const parseArray = (value) => value.split(",").map((entry) => entry.trim()).filter(Boolean);

  const startEdit = (item) => {
    setEditing(item.id);
    setForm({ ...item, images: item.images || [""], available_dates: item.available_dates || [""] });
  };

  const reset = () => { setEditing(null); setForm(defaults[type]); };

  const save = async (event) => {
    event.preventDefault();
    const payload = { ...form, price: Number(form.price), capacity: Number(form.capacity || 0), stock_quantity: Number(form.stock_quantity || 0), booked_seats: Number(form.booked_seats || 0) };
    if (type === "products") payload.images = Array.isArray(payload.images) ? payload.images.filter(Boolean) : parseArray(payload.images);
    if (type === "sessions") payload.available_dates = Array.isArray(payload.available_dates) ? payload.available_dates.filter(Boolean) : parseArray(payload.available_dates);
    if (editing) await api.put(`/admin/${endpoint}/${editing}`, payload);
    else await api.post(`/admin/${endpoint}`, payload);
    toast.success(`${labels[type]} saved`);
    reset();
    load();
  };

  const remove = async (id) => {
    await api.delete(`/admin/${endpoint}/${id}`);
    toast.success("Deleted");
    load();
  };

  return (
    <section data-testid={`admin-${type}-manager`}>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#8C857B]" data-testid={`admin-${type}-eyebrow`}>Manage</p>
          <h1 className="font-heading text-4xl text-[#2C2C2C]" data-testid={`admin-${type}-title`}>{labels[type]}</h1>
        </div>
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${labels[type].toLowerCase()}`} className="border border-[#E5E4E0] px-4 py-3 text-sm outline-none focus:border-[#8C857B]" data-testid={`admin-${type}-search-input`} />
      </div>

      <form onSubmit={save} className="mb-8 grid gap-4 border border-[#E5E4E0] bg-[#F9F8F6] p-5" data-testid={`admin-${type}-form`}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-heading text-2xl text-[#2C2C2C]" data-testid={`admin-${type}-form-title`}>{editing ? "Edit" : "Add"} {labels[type].slice(0, -1)}</h2>
          {editing && <button type="button" onClick={reset} className="p-2" data-testid={`admin-${type}-cancel-edit-button`}><X size={18} /></button>}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <input value={form[nameKey] || ""} onChange={(event) => change(nameKey, event.target.value)} required placeholder={type === "products" ? "Product name" : "Title"} className="border border-[#E5E4E0] px-4 py-3" data-testid={`admin-${type}-name-input`} />
          {type === "products" && <input value={form.slug || ""} onChange={(event) => change("slug", event.target.value)} required placeholder="Slug" className="border border-[#E5E4E0] px-4 py-3" data-testid="admin-products-slug-input" />}
          {type === "products" && <input value={form.category || ""} onChange={(event) => change("category", event.target.value)} placeholder="Category" className="border border-[#E5E4E0] px-4 py-3" data-testid="admin-products-category-input" />}
          <input type="number" value={form.price || 0} onChange={(event) => change("price", event.target.value)} placeholder="Price" className="border border-[#E5E4E0] px-4 py-3" data-testid={`admin-${type}-price-input`} />
          {type === "products" && <input type="number" value={form.stock_quantity || 0} onChange={(event) => change("stock_quantity", event.target.value)} placeholder="Stock" className="border border-[#E5E4E0] px-4 py-3" data-testid="admin-products-stock-input" />}
          {type !== "products" && <select value={form.mode || "offline"} onChange={(event) => change("mode", event.target.value)} className="border border-[#E5E4E0] px-4 py-3" data-testid={`admin-${type}-mode-select`}><option value="offline">Offline</option><option value="online">Online</option></select>}
          {type === "sessions" && <input value={(form.available_dates || []).join(", ")} onChange={(event) => change("available_dates", parseArray(event.target.value))} placeholder="Available dates comma separated" className="border border-[#E5E4E0] px-4 py-3" data-testid="admin-sessions-dates-input" />}
          {type === "sessions" && <input value={form.duration || ""} onChange={(event) => change("duration", event.target.value)} placeholder="Duration" className="border border-[#E5E4E0] px-4 py-3" data-testid="admin-sessions-duration-input" />}
          {type === "events" && <input value={form.date || ""} onChange={(event) => change("date", event.target.value)} placeholder="Date" className="border border-[#E5E4E0] px-4 py-3" data-testid="admin-events-date-input" />}
          {type === "events" && <input value={form.time || ""} onChange={(event) => change("time", event.target.value)} placeholder="Time" className="border border-[#E5E4E0] px-4 py-3" data-testid="admin-events-time-input" />}
          {type === "events" && <input value={form.location || ""} onChange={(event) => change("location", event.target.value)} placeholder="Location" className="border border-[#E5E4E0] px-4 py-3" data-testid="admin-events-location-input" />}
          {type !== "products" && <input type="number" value={form.capacity || 1} onChange={(event) => change("capacity", event.target.value)} placeholder="Capacity" className="border border-[#E5E4E0] px-4 py-3" data-testid={`admin-${type}-capacity-input`} />}
          <input value={type === "products" ? (form.images || []).join(", ") : form.image || ""} onChange={(event) => type === "products" ? change("images", parseArray(event.target.value)) : change("image", event.target.value)} placeholder="Image URL" className="border border-[#E5E4E0] px-4 py-3 md:col-span-2" data-testid={`admin-${type}-image-input`} />
          <textarea value={form.description || ""} onChange={(event) => change("description", event.target.value)} required placeholder="Description" className="min-h-28 border border-[#E5E4E0] px-4 py-3 md:col-span-2" data-testid={`admin-${type}-description-input`} />
        </div>
        <button className="inline-flex w-fit items-center gap-2 bg-[#8C857B] px-5 py-3 text-sm text-white" data-testid={`admin-${type}-save-button`}><Save size={16} /> Save</button>
      </form>

      <div className="grid gap-3" data-testid={`admin-${type}-list`}>
        {filtered.map((item) => (
          <div key={item.id} className="flex flex-col justify-between gap-4 border border-[#E5E4E0] p-4 sm:flex-row sm:items-center" data-testid={`admin-${type}-row-${item.id}`}>
            <div>
              <h3 className="font-heading text-xl text-[#2C2C2C]" data-testid={`admin-${type}-row-name-${item.id}`}>{item[nameKey]}</h3>
              <p className="text-sm text-[#5C5B57]" data-testid={`admin-${type}-row-meta-${item.id}`}>{formatINR(item.price)} · {type === "products" ? `${item.stock_quantity} in stock` : `${item.mode} · ${item.capacity} capacity`}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => startEdit(item)} className="border border-[#E5E4E0] p-3" data-testid={`admin-${type}-edit-button-${item.id}`}><Edit3 size={16} /></button>
              <button onClick={() => remove(item.id)} className="border border-[#E5E4E0] p-3 text-[#A87068]" data-testid={`admin-${type}-delete-button-${item.id}`}><Trash2 size={16} /></button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}