import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { formatINR, getPrimaryImage } from "../../lib/api";
import { useCart } from "../../context/CartContext";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const image = getPrimaryImage(product);

  return (
    <article className="group" data-testid={`product-card-${product.id}`}>
      <Link to={`/product/${product.id}`} className="block overflow-hidden bg-[#EFEBE6]" data-testid={`product-card-image-link-${product.id}`}>
        <img src={image} alt={product.name} className="aspect-[4/5] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" data-testid={`product-card-image-${product.id}`} />
      </Link>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#8C857B]" data-testid={`product-card-category-${product.id}`}>{product.category}</p>
          <Link to={`/product/${product.id}`} className="mt-1 block font-heading text-xl text-[#2C2C2C]" data-testid={`product-card-name-${product.id}`}>{product.name}</Link>
          <p className="mt-1 text-sm text-[#5C5B57]" data-testid={`product-card-price-${product.id}`}>{formatINR(product.price)}</p>
        </div>
        <button
          onClick={() => addItem({ item_id: product.id, item_type: "product", name: product.name, price: product.price, image, quantity: 1 })}
          className="grid h-10 w-10 shrink-0 place-items-center border border-[#D1C8B8] text-[#2C2C2C] transition-colors duration-300 hover:bg-[#8C857B] hover:text-white"
          data-testid={`product-card-add-button-${product.id}`}
          aria-label={`Add ${product.name} to cart`}
        >
          <Plus size={17} strokeWidth={1.5} />
        </button>
      </div>
    </article>
  );
}