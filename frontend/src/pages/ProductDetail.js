import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import Header from "../components/store/Header";
import { api, formatINR, getPrimaryImage } from "../lib/api";
import { useCart } from "../context/CartContext";
import Footer from "../components/store/Footer";

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();

  useEffect(() => { api.get(`/products/${id}`).then((response) => setProduct(response.data)); }, [id]);

  if (!product) return <div className="min-h-screen bg-[#F9F8F6]" data-testid="product-detail-loading"><Header /><main className="p-10 text-[#5C5B57]">Loading product...</main></div>;

  const image = getPrimaryImage(product);
  const add = () => addItem({ item_id: product.id, item_type: "product", name: product.name, price: product.price, image, quantity });

  return (
    <div className="min-h-screen bg-[#F9F8F6]" data-testid="product-detail-page">
      <Header />
      <main className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-2 lg:px-10">
        <div className="overflow-hidden bg-[#EFEBE6]" data-testid="product-detail-image-panel"><img src={image} alt={product.name} className="aspect-[4/5] w-full object-cover" data-testid="product-detail-image" /></div>
        <section className="flex flex-col justify-center" data-testid="product-detail-info">
          <Link to="/shop" className="mb-8 inline-flex items-center gap-2 text-sm text-[#5C5B57]" data-testid="product-detail-back-link"><ArrowLeft size={15} /> Back to shop</Link>
          <p className="text-xs uppercase tracking-[0.2em] text-[#8C857B]" data-testid="product-detail-category">{product.category}</p>
          <h1 className="mt-3 font-heading text-4xl font-light text-[#2C2C2C] sm:text-5xl" data-testid="product-detail-name">{product.name}</h1>
          <p className="mt-4 text-2xl text-[#2C2C2C]" data-testid="product-detail-price">{formatINR(product.price)}</p>
          <p className="mt-7 leading-8 text-[#5C5B57]" data-testid="product-detail-description">{product.description}</p>
          <div className="mt-8 grid gap-3 border-y border-[#E5E4E0] py-6 text-sm text-[#5C5B57]" data-testid="product-detail-specs">
            <p data-testid="product-detail-material"><span className="text-[#2C2C2C]">Material:</span> {product.material}</p>
            <p data-testid="product-detail-dimensions"><span className="text-[#2C2C2C]">Dimensions:</span> {product.dimensions}</p>
            <p data-testid="product-detail-care"><span className="text-[#2C2C2C]">Care:</span> {product.care_instructions}</p>
            <p data-testid="product-detail-stock"><span className="text-[#2C2C2C]">Stock:</span> {product.stock_quantity} available</p>
          </div>
          <p className="mt-6 bg-white/70 p-4 text-sm leading-6 text-[#5C5B57]" data-testid="product-detail-handmade-note">Each piece is individually made, so small variations are part of the object’s character.</p>
          <div className="mt-8 flex flex-wrap gap-3" data-testid="product-detail-actions">
            <input type="number" min="1" value={quantity} onChange={(event) => setQuantity(Math.max(1, Number(event.target.value)))} className="w-24 border border-[#E5E4E0] bg-white px-4 py-3" data-testid="product-detail-quantity-input" />
            <button onClick={add} className="inline-flex items-center gap-2 bg-[#8C857B] px-7 py-3 text-sm text-white hover:bg-[#70695F]" data-testid="product-detail-add-button"><ShoppingBag size={16} /> Add to cart</button>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}