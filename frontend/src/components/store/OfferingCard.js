import { Calendar, MapPin, Plus } from "lucide-react";
import { formatINR, getPrimaryImage } from "../../lib/api";
import { useCart } from "../../context/CartContext";

export default function OfferingCard({ item, type }) {
  const { addItem } = useCart();
  const image = getPrimaryImage(item);
  const isEvent = type === "event";
  const title = item.title;
  const date = isEvent ? item.date : item.available_dates?.[0];

  return (
    <article className="grid gap-5 border border-[#E5E4E0] bg-white p-4 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_12px_35px_rgba(0,0,0,0.05)] sm:grid-cols-[180px_1fr]" data-testid={`${type}-card-${item.id}`}>
      <img src={image} alt={title} className="aspect-[4/3] w-full object-cover" data-testid={`${type}-card-image-${item.id}`} />
      <div className="flex flex-col justify-between gap-5">
        <div>
          <div className="mb-3 flex flex-wrap gap-2">
            <span className="border border-[#D1C8B8] px-3 py-1 text-xs uppercase tracking-[0.16em] text-[#8C857B]" data-testid={`${type}-card-mode-${item.id}`}>{item.mode}</span>
            <span className="border border-[#E5E4E0] px-3 py-1 text-xs text-[#5C5B57]" data-testid={`${type}-card-price-${item.id}`}>{formatINR(item.price)}</span>
          </div>
          <h3 className="font-heading text-2xl text-[#2C2C2C]" data-testid={`${type}-card-title-${item.id}`}>{title}</h3>
          <p className="mt-2 text-sm leading-6 text-[#5C5B57]" data-testid={`${type}-card-description-${item.id}`}>{item.description}</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-[#5C5B57]">
            <span className="inline-flex items-center gap-2" data-testid={`${type}-card-date-${item.id}`}><Calendar size={15} /> {date}</span>
            <span className="inline-flex items-center gap-2" data-testid={`${type}-card-location-${item.id}`}><MapPin size={15} /> {isEvent ? item.location : item.duration}</span>
          </div>
        </div>
        <button
          onClick={() => addItem({ item_id: item.id, item_type: type, name: title, price: item.price, image, quantity: 1, booking_date: date })}
          className="inline-flex w-fit items-center gap-2 bg-[#8C857B] px-5 py-3 text-sm text-white transition-colors duration-300 hover:bg-[#70695F]"
          data-testid={`${type}-card-book-button-${item.id}`}
        >
          <Plus size={16} /> {isEvent ? "Book seat" : "Book session"}
        </button>
      </div>
    </article>
  );
}