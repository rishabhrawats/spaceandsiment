import { useEffect, useMemo, useState } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import AdminLayout from "../components/admin/AdminLayout";
import { api } from "../lib/api";
import { useSiteContent } from "../context/SiteContentContext";

const sections = [
  { title: "Brand & Announcement", fields: [["brand_name", "Website name"], ["announcement_text", "Top announcement bar"], ["instagram_url", "Instagram URL"]] },
  { title: "Homepage Hero", fields: [["hero_eyebrow", "Hero eyebrow"], ["hero_title", "Hero headline", "textarea"], ["hero_subtitle", "Hero paragraph", "textarea"], ["hero_primary_cta", "Primary button"], ["hero_secondary_cta", "Secondary button"], ["hero_main_image", "Main banner image URL"], ["hero_side_image", "Side banner image URL"]] },
  { title: "Feature Cards", fields: [["feature_1_title", "Feature 1 title"], ["feature_1_text", "Feature 1 text", "textarea"], ["feature_2_title", "Feature 2 title"], ["feature_2_text", "Feature 2 text", "textarea"], ["feature_3_title", "Feature 3 title"], ["feature_3_text", "Feature 3 text", "textarea"]] },
  { title: "Products Section", fields: [["featured_products_eyebrow", "Eyebrow"], ["featured_products_title", "Section title"]] },
  { title: "Founder Story", fields: [["founder_eyebrow", "Eyebrow"], ["founder_title", "Founder headline", "textarea"], ["founder_body", "Founder paragraph 1", "textarea"], ["founder_body_two", "Founder paragraph 2", "textarea"], ["founder_image_one", "Founder/studio image 1 URL"], ["founder_image_two", "Founder/studio image 2 URL"]] },
  { title: "Offerings & Story", fields: [["offerings_eyebrow", "Offerings eyebrow"], ["offerings_title", "Offerings title"], ["story_eyebrow", "Story eyebrow"], ["story_text", "Story text", "textarea"]] },
  { title: "Collection Tiles", fields: [["tiles_eyebrow", "Tiles eyebrow"], ["tiles_title", "Tiles heading"], ["tile_1_title", "Tile 1 title"], ["tile_1_label", "Tile 1 button"], ["tile_1_image", "Tile 1 image"], ["tile_2_title", "Tile 2 title"], ["tile_2_label", "Tile 2 button"], ["tile_2_image", "Tile 2 image"], ["tile_3_title", "Tile 3 title"], ["tile_3_label", "Tile 3 button"], ["tile_3_image", "Tile 3 image"]] },
  { title: "Footer", fields: [["footer_description", "Footer description", "textarea"], ["footer_location", "Studio location"], ["footer_phone", "Phone/WhatsApp text"], ["footer_email", "Email"], ["newsletter_title", "Newsletter title"], ["newsletter_copy", "Newsletter copy", "textarea"]] },
  { title: "Page Headings", fields: [["shop_eyebrow", "Shop eyebrow"], ["shop_title", "Shop title"], ["sessions_title", "Sessions title"], ["sessions_subtitle", "Sessions subtitle", "textarea"], ["events_title", "Events title"], ["events_subtitle", "Events subtitle", "textarea"]] },
];

export default function AdminSiteEditor() {
  const { refreshContent } = useSiteContent();
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/admin/site-content").then((response) => setForm(response.data));
  }, []);

  const imageFields = useMemo(() => sections.flatMap((section) => section.fields).filter(([key]) => key.includes("image")), []);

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
      <form onSubmit={save} data-testid="admin-site-editor-page">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]" data-testid="admin-site-editor-eyebrow">Website editor</p>
            <h1 className="mt-3 font-heading text-4xl text-[#2C2C2C]" data-testid="admin-site-editor-title">Edit complete website content</h1>
            <p className="mt-2 text-sm text-[#5C5B57]" data-testid="admin-site-editor-subtitle">Change homepage copy, banner images, founder story, page headings, footer, and brand name from here.</p>
          </div>
          <button disabled={saving} className="inline-flex items-center gap-2 bg-[#8C857B] px-6 py-3 text-sm text-white disabled:opacity-60" data-testid="admin-site-editor-save-button"><Save size={16} /> {saving ? "Saving..." : "Save website"}</button>
        </div>

        <div className="mb-8 grid gap-4 border border-[#E5E4E0] bg-[#F9F8F6] p-5 md:grid-cols-3" data-testid="admin-site-editor-image-preview-grid">
          {imageFields.slice(0, 6).map(([key, label]) => form[key] ? <div key={key} data-testid={`admin-image-preview-${key}`}><p className="mb-2 text-xs uppercase tracking-[0.14em] text-[#8C857B]">{label}</p><img src={form[key]} alt={label} className="aspect-[4/3] w-full object-cover" /></div> : null)}
        </div>

        <div className="grid gap-6" data-testid="admin-site-editor-sections">
          {sections.map((section) => (
            <section key={section.title} className="border border-[#E5E4E0] bg-[#F9F8F6] p-5" data-testid={`admin-site-section-${section.title.toLowerCase().replaceAll(" ", "-").replaceAll("&", "and")}`}>
              <h2 className="mb-5 font-heading text-2xl text-[#2C2C2C]" data-testid={`admin-site-section-title-${section.title.toLowerCase().replaceAll(" ", "-").replaceAll("&", "and")}`}>{section.title}</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {section.fields.map(([key, label, type]) => (
                  <label key={key} className={type === "textarea" || key.includes("image") ? "md:col-span-2" : ""} data-testid={`admin-site-label-${key}`}>
                    <span className="mb-1 block text-sm text-[#5C5B57]">{label}</span>
                    {type === "textarea" ? (
                      <textarea name={key} data-site-content-key={key} value={form[key] || ""} onChange={(event) => change(key, event.target.value)} className="min-h-24 w-full border border-[#E5E4E0] bg-white px-4 py-3 outline-none focus:border-[#8C857B]" data-testid={`admin-site-input-${key}`} />
                    ) : (
                      <input name={key} data-site-content-key={key} value={form[key] || ""} onChange={(event) => change(key, event.target.value)} className="w-full border border-[#E5E4E0] bg-white px-4 py-3 outline-none focus:border-[#8C857B]" data-testid={`admin-site-input-${key}`} />
                    )}
                  </label>
                ))}
              </div>
            </section>
          ))}
        </div>
      </form>
    </AdminLayout>
  );
}