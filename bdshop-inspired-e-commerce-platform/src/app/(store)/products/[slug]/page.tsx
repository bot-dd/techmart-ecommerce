"use client";
import { useEffect, useState, use } from "react";
import Link from "next/link";
import { addToCart } from "@/store/cart";
import { useRouter } from "next/navigation";

interface Product {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  originalPrice: string;
  salePrice: string | null;
  stock: number | null;
  images: string[] | null;
  specifications: Record<string, string> | null;
  tags: string[] | null;
  variants: { name: string; options: string[] }[] | null;
  categoryName: string | null;
  categorySlug: string | null;
  flashSale: boolean | null;
}

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [lightbox, setLightbox] = useState(false);

  useEffect(() => {
    fetch(`/api/products/${slug}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          setProduct(null);
        } else {
          setProduct(data);
          // Set default variants
          if (data.variants && data.variants.length > 0) {
            const defaults: Record<string, string> = {};
            data.variants.forEach((v: { name: string; options: string[] }) => {
              if (v.options.length > 0) defaults[v.name] = v.options[0];
            });
            setSelectedVariants(defaults);
          }
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-pulse grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="h-[500px] bg-gray-200 rounded-xl" />
          <div className="space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4" />
            <div className="h-6 bg-gray-200 rounded w-1/3" />
            <div className="h-32 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h1>
        <Link href="/" className="text-primary font-medium hover:underline">← Back to Home</Link>
      </div>
    );
  }

  const price = Number(product.salePrice || product.originalPrice);
  const origPrice = Number(product.originalPrice);
  const discount = product.salePrice ? Math.round(((origPrice - price) / origPrice) * 100) : 0;
  const inStock = (product.stock ?? 0) > 0;
  const images = product.images && product.images.length > 0 ? product.images : [];

  const variantString = Object.entries(selectedVariants).map(([k, v]) => `${k}: ${v}`).join(", ");

  const handleAddToCart = () => {
    addToCart({
      productId: product.id,
      title: product.title,
      price,
      originalPrice: origPrice,
      quantity,
      image: images[0] || "",
      slug: product.slug,
      variant: variantString || undefined,
    });
  };

  const handleBuyNow = () => {
    handleAddToCart();
    router.push("/checkout");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-primary">Home</Link>
        <span>/</span>
        {product.categorySlug && (
          <>
            <Link href={`/category/${product.categorySlug}`} className="hover:text-primary">{product.categoryName}</Link>
            <span>/</span>
          </>
        )}
        <span className="text-gray-900 truncate max-w-xs">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Image Gallery */}
        <div>
          <div
            className="relative aspect-square bg-white rounded-xl border overflow-hidden cursor-zoom-in"
            onClick={() => images.length > 0 && setLightbox(true)}
          >
            {images[selectedImage] ? (
              <img src={images[selectedImage]} alt={product.title} className="w-full h-full object-contain p-4" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300 text-8xl">📦</div>
            )}
            {discount > 0 && (
              <span className="absolute top-3 left-3 bg-primary text-white text-sm font-bold px-3 py-1 rounded-lg">
                -{discount}% OFF
              </span>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-20 h-20 rounded-lg border-2 overflow-hidden flex-shrink-0 ${idx === selectedImage ? "border-primary" : "border-gray-200"}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">{product.title}</h1>

          <div className="flex items-center gap-3 mb-4">
            <span className={`text-sm font-semibold px-3 py-1 rounded-full ${inStock ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
              {inStock ? `✓ In Stock (${product.stock})` : "✗ Out of Stock"}
            </span>
            {product.flashSale && (
              <span className="bg-accent text-white text-sm font-bold px-3 py-1 rounded-full">⚡ Flash Sale</span>
            )}
          </div>

          {/* Price */}
          <div className="bg-gray-50 rounded-xl p-4 mb-5">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-primary">৳{price.toLocaleString()}</span>
              {discount > 0 && (
                <>
                  <span className="text-lg text-gray-400 line-through">৳{origPrice.toLocaleString()}</span>
                  <span className="text-sm font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded">Save ৳{(origPrice - price).toLocaleString()}</span>
                </>
              )}
            </div>
          </div>

          {/* Variants */}
          {product.variants && product.variants.length > 0 && product.variants.map((variant) => (
            <div key={variant.name} className="mb-4">
              <label className="text-sm font-semibold text-gray-700 mb-2 block">{variant.name}</label>
              <div className="flex flex-wrap gap-2">
                {variant.options.map((option) => (
                  <button
                    key={option}
                    onClick={() => setSelectedVariants((prev) => ({ ...prev, [variant.name]: option }))}
                    className={`px-4 py-2 text-sm rounded-lg border-2 transition-colors ${
                      selectedVariants[variant.name] === option
                        ? "border-primary text-primary bg-primary/5 font-semibold"
                        : "border-gray-200 text-gray-600 hover:border-gray-300"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {/* Quantity */}
          <div className="mb-5">
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Quantity</label>
            <div className="flex items-center border border-gray-200 rounded-lg w-fit">
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="px-4 py-2 text-lg text-gray-600 hover:bg-gray-50">−</button>
              <span className="px-6 py-2 font-semibold border-x">{quantity}</span>
              <button onClick={() => setQuantity((q) => q + 1)} className="px-4 py-2 text-lg text-gray-600 hover:bg-gray-50">+</button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mb-6">
            <button
              onClick={handleAddToCart}
              disabled={!inStock}
              className="flex-1 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors disabled:bg-gray-300"
            >
              🛒 Add to Cart
            </button>
            <button
              onClick={handleBuyNow}
              disabled={!inStock}
              className="flex-1 py-3 bg-accent text-white font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:bg-gray-300"
            >
              ⚡ Buy Now
            </button>
          </div>

          {/* Description */}
          {product.description && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>
            </div>
          )}

          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span key={tag} className="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full">#{tag}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Specifications */}
      {product.specifications && Object.keys(product.specifications).length > 0 && (
        <div className="mt-10">
          <h3 className="text-xl font-bold text-gray-900 mb-4">📋 Specifications</h3>
          <div className="bg-white rounded-xl border overflow-hidden">
            <table className="w-full">
              <tbody>
                {Object.entries(product.specifications).map(([key, value], idx) => (
                  <tr key={key} className={idx % 2 === 0 ? "bg-gray-50" : "bg-white"}>
                    <td className="px-5 py-3 text-sm font-semibold text-gray-700 w-1/3 border-r">{key}</td>
                    <td className="px-5 py-3 text-sm text-gray-600">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightbox && images.length > 0 && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center" onClick={() => setLightbox(false)}>
          <button className="absolute top-4 right-4 text-white text-3xl hover:text-gray-300" onClick={() => setLightbox(false)}>✕</button>
          <img src={images[selectedImage]} alt="" className="max-w-[90vw] max-h-[90vh] object-contain" onClick={(e) => e.stopPropagation()} />
          {images.length > 1 && (
            <>
              <button
                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white text-2xl"
                onClick={(e) => { e.stopPropagation(); setSelectedImage((i) => (i - 1 + images.length) % images.length); }}
              >‹</button>
              <button
                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white text-2xl"
                onClick={(e) => { e.stopPropagation(); setSelectedImage((i) => (i + 1) % images.length); }}
              >›</button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
