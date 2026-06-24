import { useEffect, useState } from "react";
import { ExternalLink, Image, MousePointer2, Save, Type } from "lucide-react";
import { toast } from "sonner";
import AdminLayout from "../components/admin/AdminLayout";
import { api } from "../lib/api";
import { useSiteContent } from "../context/SiteContentContext";

const sections = [
  { id: "brand", title: "Brand & top bar", hint: "Logo, announcement strip, and Instagram link.", fields: [["brand_name", "Website name"], ["announcement_text", "Top announcement bar", "textarea"], ["instagram_url", "Instagram URL", "url"]] },
  { id: "hero", title: "Homepage hero", hint: "Main headline, buttons, and banner images.", fields: [["hero_eyebrow", "Small text above headline"], ["hero_title", "Main headline", "textarea"], ["hero_subtitle", "Hero paragraph", "textarea"], ["hero_primary_cta", "Primary button text"], ["hero_secondary_cta", "Secondary button text"], ["hero_main_image", "Large banner image URL", "url"], ["hero_side_image", "Side banner image URL", "url"]] },
  { id: "features", title: "Three feature cards", hint: "The three cards below the hero.", fields: [["feature_1_title", "Card 1 title"], ["feature_1_text", "Card 1 text", "textarea"], ["feature_2_title", "Card 2 title"], ["feature_2_text", "Card 2 text", "textarea"], ["feature_3_title", "Card 3 title"], ["feature_3_text", "Card 3 text", "textarea"]] },
  { id: "products", title: "Featured products area", hint: "Heading above product cards.", fields: [["featured_products_eyebrow", "Small heading"], ["featured_products_title", "Section headline"]] },
  { id: "founder", title: "Founder story", hint: "Founder copy and story images.", fields: [["founder_eyebrow", "Small heading"], ["founder_title", "Founder headline", "textarea"], ["founder_body", "Founder paragraph 1", "textarea"], ["founder_body_two", "Founder paragraph 2", "textarea"], ["founder_image_one", "Founder/studio image 1 URL", "url"], ["founder_image_two", "Founder/studio image 2 URL", "url"]] },
  { id: "offerings", title: "Offerings + story band", hint: "Art therapy/workshop heading and quote band.", fields: [["offerings_eyebrow", "Offerings small heading"], ["offerings_title", "Offerings headline"], ["story_eyebrow", "Story band small heading"], ["story_text", "Story band text", "textarea"]] },
  { id: "tiles", title: "Collection tiles", hint: "Three large clickable image tiles.", fields: [["tiles_eyebrow", "Small heading"], ["tiles_title", "Section headline"], ["tile_1_title", "Tile 1 title"], ["tile_1_label", "Tile 1 button"], ["tile_1_image", "Tile 1 image URL", "url"], ["tile_2_title", "Tile 2 title"], ["tile_2_label", "Tile 2 button"], ["tile_2_image", "Tile 2 image URL", "url"], ["tile_3_title", "Tile 3 title"], ["tile_3_label", "Tile 3 button"], ["tile_3_image", "Tile 3 image URL", "url"]] },
  { id: "footer", title: "Footer", hint: "Bottom website footer and newsletter.", fields: [["footer_description", "Footer description", "textarea"], ["footer_location", "Studio location"], ["footer_phone", "Phone/WhatsApp text"], ["footer_email", "Email"], ["newsletter_title", "Newsletter title"], ["newsletter_copy", "Newsletter copy", "textarea"]] },
  { id: "pages", title: "Other page headings", hint: "Shop, Art Therapy, and Workshop page intros.", fields: [["shop_eyebrow", "Shop small heading"], ["shop_title", "Shop headline"], ["sessions_title", "Art therapy page headline"], ["sessions_subtitle", "Art therapy page subtitle", "textarea"], ["events_title", "Events page headline"], ["events_subtitle", "Events page subtitle", "textarea"]] },
];

const getSection = (id) => sections.find((section) => section.id === id) || sections[0];

function EditableFrame({ id, selected, onSelect, label, children, className = "" }) {
  const isSelected = selected === id;
  return (
    <button
      type="button"
      onClick={() => onSelect(id)}
      className={`group relative block w-full text-left transition-all duration-300 ${isSelected ? "ring-2 ring-[#8C857B] ring-offset-4" : "hover:ring-1 hover:ring-[#D1C8B8] hover:ring-offset-2"} ${className}`}
      data-testid={`visual-editor-preview-${id}-button`}
    >
      <span className={`absolute left-3 top-3 z-10 inline-flex items-center gap-1 px-2 py-1 text-[10px] uppercase tracking-[0.16em] shadow-sm ${isSelected ? "bg-[#8C857B] text-white" : "bg-white/90 text-[#5C5B57]"}`} data-testid={`visual-editor-preview-${id}-badge`}>
        <MousePointer2 size={11} /> {label}
      </span>
      {children}
    </button>
  );
}

export default function AdminSiteEditor() {
  const { refreshContent } = useSiteContent();
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [selectedSection, setSelectedSection] = useState("hero");

  useEffect(() => {
    api.get("/admin/site-content").then((response) => setForm(response.data));
  }, []);

  const selected = getSection(selectedSection);

  const change = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const save = async (event) => {
    event.preventDefault();
    const payload = { ...form };
    event.currentTarget.querySelectorAll("[data-site-content-key]").forEach((field) => {
      payload[field.getAttribute("data-site-content-key")] = field.value;
    });
    setSaving(true);
    try {
      const response = await api.put("/admin/site-content", payload);
      setForm(response.data);
      await refreshContent();
      toast.success("Website content updated");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Unable to save content");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <form onSubmit={save} className="space-y-6" data-testid="admin-site-editor-page">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]" data-testid="admin-site-editor-eyebrow">Website editor</p>
            <h1 className="mt-3 font-heading text-4xl text-[#2C2C2C]" data-testid="admin-site-editor-title">Visual website editor</h1>
            <p className="mt-2 text-sm text-[#5C5B57]" data-testid="admin-site-editor-subtitle">Click any section in the preview, edit it on the right, then save.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border border-[#E5E4E0] bg-white px-5 py-3 text-sm text-[#2C2C2C]" data-testid="admin-site-editor-open-site-link"><ExternalLink size={16} /> Open site</a>
            <button disabled={saving} className="inline-flex items-center gap-2 bg-[#8C857B] px-6 py-3 text-sm text-white disabled:opacity-60" data-testid="admin-site-editor-save-button"><Save size={16} /> {saving ? "Saving..." : "Save website"}</button>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_390px]" data-testid="visual-editor-workspace">
          <section className="overflow-hidden border border-[#E5E4E0] bg-[#F9F8F6]" data-testid="visual-editor-preview-panel">
            <div className="flex items-center justify-between border-b border-[#E5E4E0] bg-white px-4 py-3">
              <p className="inline-flex items-center gap-2 text-sm text-[#5C5B57]" data-testid="visual-editor-preview-title"><MousePointer2 size={15} /> Click preview sections to edit</p>
              <span className="text-xs uppercase tracking-[0.16em] text-[#8C857B]" data-testid="visual-editor-current-section">Editing: {selected.title}</span>
            </div>

            <div className="max-h-[980px] overflow-y-auto p-4" data-testid="visual-editor-scroll-preview">
              <EditableFrame id="brand" selected={selectedSection} onSelect={setSelectedSection} label="Brand & top bar" className="mb-4 bg-white">
                <div className="border-b border-[#E5E4E0] px-5 py-4 text-center font-heading text-xl tracking-[0.08em] text-[#2C2C2C]" data-testid="visual-preview-brand-name">{form.brand_name}</div>
                <div className="bg-[#EFEBE6] px-5 py-3 text-center text-xs uppercase tracking-[0.16em] text-[#5C5B57]" data-testid="visual-preview-announcement">{form.announcement_text}</div>
              </EditableFrame>

              <EditableFrame id="hero" selected={selectedSection} onSelect={setSelectedSection} label="Homepage hero" className="mb-4 bg-white p-4">
                <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
                  <div className="relative min-h-[390px] overflow-hidden bg-[#D1C8B8] p-7">
                    {form.hero_main_image && <img src={form.hero_main_image} alt="Hero main" className="absolute inset-0 h-full w-full object-cover" data-testid="visual-preview-hero-main-image" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2C2C2C]/60 to-transparent" />
                    <div className="relative flex h-full flex-col justify-end pt-28 text-white">
                      <p className="text-xs uppercase tracking-[0.2em]" data-testid="visual-preview-hero-eyebrow">{form.hero_eyebrow}</p>
                      <h2 className="mt-4 font-heading text-4xl font-light leading-tight" data-testid="visual-preview-hero-title">{form.hero_title}</h2>
                      <div className="mt-5 flex gap-3 text-sm"><span className="bg-white px-4 py-2 text-[#2C2C2C]">{form.hero_primary_cta}</span><span className="border border-white px-4 py-2">{form.hero_secondary_cta}</span></div>
                    </div>
                  </div>
                  <div className="grid gap-4">
                    {form.hero_side_image && <img src={form.hero_side_image} alt="Hero side" className="h-64 w-full object-cover" data-testid="visual-preview-hero-side-image" />}
                    <p className="bg-[#F9F8F6] p-5 text-sm leading-7 text-[#5C5B57]" data-testid="visual-preview-hero-subtitle">{form.hero_subtitle}</p>
                  </div>
                </div>
              </EditableFrame>

              <EditableFrame id="features" selected={selectedSection} onSelect={setSelectedSection} label="Feature cards" className="mb-4 bg-white p-4">
                <div className="grid gap-3 md:grid-cols-3">
                  {[1, 2, 3].map((number) => <div key={number} className="border border-[#E5E4E0] p-5" data-testid={`visual-preview-feature-${number}`}><h3 className="font-heading text-xl">{form[`feature_${number}_title`]}</h3><p className="mt-2 text-sm text-[#5C5B57]">{form[`feature_${number}_text`]}</p></div>)}
                </div>
              </EditableFrame>

              <EditableFrame id="products" selected={selectedSection} onSelect={setSelectedSection} label="Featured products" className="mb-4 bg-white p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]" data-testid="visual-preview-products-eyebrow">{form.featured_products_eyebrow}</p>
                <h2 className="mt-2 font-heading text-3xl text-[#2C2C2C]" data-testid="visual-preview-products-title">{form.featured_products_title}</h2>
                <div className="mt-5 grid gap-3 md:grid-cols-4">{["Product", "Product", "Product", "Product"].map((item, index) => <div key={`${item}-${index}`} className="aspect-[4/5] bg-[#EFEBE6] p-3 text-xs text-[#8A8984]">{item} card</div>)}</div>
              </EditableFrame>

              <EditableFrame id="founder" selected={selectedSection} onSelect={setSelectedSection} label="Founder story" className="mb-4 bg-white p-4">
                <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
                  <div className="grid grid-cols-2 gap-3">{form.founder_image_one && <img src={form.founder_image_one} alt="Founder one" className="mt-8 aspect-[3/4] w-full object-cover" />}{form.founder_image_two && <img src={form.founder_image_two} alt="Founder two" className="aspect-[3/4] w-full object-cover" />}</div>
                  <div className="self-center"><p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]">{form.founder_eyebrow}</p><h2 className="mt-3 font-heading text-3xl font-light leading-tight">{form.founder_title}</h2><p className="mt-4 text-sm leading-7 text-[#5C5B57]">{form.founder_body}</p><p className="mt-3 text-sm leading-7 text-[#5C5B57]">{form.founder_body_two}</p></div>
                </div>
              </EditableFrame>

              <EditableFrame id="offerings" selected={selectedSection} onSelect={setSelectedSection} label="Offerings + story" className="mb-4 bg-white p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]">{form.offerings_eyebrow}</p><h2 className="mt-2 font-heading text-3xl">{form.offerings_title}</h2>
                <div className="mt-5 bg-[#EFEBE6] p-6"><p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]">{form.story_eyebrow}</p><p className="mt-3 font-heading text-2xl font-light leading-snug">{form.story_text}</p></div>
              </EditableFrame>

              <EditableFrame id="tiles" selected={selectedSection} onSelect={setSelectedSection} label="Collection tiles" className="mb-4 bg-white p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]">{form.tiles_eyebrow}</p><h2 className="mt-2 font-heading text-3xl">{form.tiles_title}</h2>
                <div className="mt-5 grid gap-3 md:grid-cols-3">{[1, 2, 3].map((number) => <div key={number} className="relative min-h-48 overflow-hidden bg-[#D1C8B8]" data-testid={`visual-preview-tile-${number}`}>{form[`tile_${number}_image`] && <img src={form[`tile_${number}_image`]} alt={`Tile ${number}`} className="absolute inset-0 h-full w-full object-cover" />}<div className="absolute inset-0 bg-gradient-to-t from-[#2C2C2C]/60 to-transparent" /><div className="absolute bottom-0 p-4 text-white"><h3 className="font-heading text-xl">{form[`tile_${number}_title`]}</h3><p className="mt-2 text-xs">{form[`tile_${number}_label`]}</p></div></div>)}</div>
              </EditableFrame>

              <EditableFrame id="footer" selected={selectedSection} onSelect={setSelectedSection} label="Footer" className="mb-4 bg-[#EFEBE6] p-5">
                <div className="grid gap-5 md:grid-cols-3"><div><h3 className="font-heading text-xl">{form.brand_name}</h3><p className="mt-3 text-sm text-[#5C5B57]">{form.footer_description}</p></div><div className="text-sm text-[#5C5B57]"><p>{form.footer_location}</p><p className="mt-2">{form.footer_phone}</p><p className="mt-2">{form.footer_email}</p></div><div><p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]">{form.newsletter_title}</p><p className="mt-2 text-sm text-[#5C5B57]">{form.newsletter_copy}</p></div></div>
              </EditableFrame>

              <EditableFrame id="pages" selected={selectedSection} onSelect={setSelectedSection} label="Other pages" className="bg-white p-5">
                <div className="grid gap-3 md:grid-cols-3">{[[form.shop_eyebrow, form.shop_title], ["Art Therapy", form.sessions_title], ["Workshops", form.events_title]].map(([eyebrow, title]) => <div key={title} className="border border-[#E5E4E0] p-4"><p className="text-xs uppercase tracking-[0.16em] text-[#8C857B]">{eyebrow}</p><h3 className="mt-2 font-heading text-xl">{title}</h3></div>)}</div>
              </EditableFrame>
            </div>
          </section>

          <aside className="h-fit border border-[#E5E4E0] bg-white xl:sticky xl:top-6" data-testid="visual-editor-side-panel">
            <div className="border-b border-[#E5E4E0] bg-[#F9F8F6] p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-[#8C857B]" data-testid="visual-editor-side-eyebrow">Selected section</p>
              <h2 className="mt-2 font-heading text-2xl text-[#2C2C2C]" data-testid="visual-editor-side-title">{selected.title}</h2>
              <p className="mt-2 text-sm leading-6 text-[#5C5B57]" data-testid="visual-editor-side-hint">{selected.hint}</p>
            </div>

            <div className="grid max-h-[760px] gap-4 overflow-y-auto p-5" data-testid="visual-editor-selected-fields">
              {selected.fields.map(([key, label, type]) => {
                const isImage = type === "url" && key.includes("image");
                return (
                  <label key={key} data-testid={`admin-site-label-${key}`}>
                    <span className="mb-1 flex items-center gap-2 text-sm text-[#5C5B57]">{isImage ? <Image size={15} /> : <Type size={15} />} {label}</span>
                    {type === "textarea" ? (
                      <textarea name={key} data-site-content-key={key} value={form[key] || ""} onChange={(event) => change(key, event.target.value)} className="min-h-28 w-full border border-[#E5E4E0] bg-white px-4 py-3 text-sm outline-none focus:border-[#8C857B]" data-testid={`admin-site-input-${key}`} />
                    ) : (
                      <input name={key} data-site-content-key={key} value={form[key] || ""} onChange={(event) => change(key, event.target.value)} className="w-full border border-[#E5E4E0] bg-white px-4 py-3 text-sm outline-none focus:border-[#8C857B]" data-testid={`admin-site-input-${key}`} />
                    )}
                    {isImage && form[key] && <img src={form[key]} alt={label} className="mt-2 aspect-[5/2] w-full object-cover" data-testid={`visual-editor-field-image-preview-${key}`} />}
                  </label>
                );
              })}
            </div>
          </aside>
        </div>
      </form>
    </AdminLayout>
  );
}