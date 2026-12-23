import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import { formatINR } from "../lib/format";
import { useCartStore } from "../store/useCartStore";
import type { Product } from "../types";
import { AddStepper } from "./AddStepper";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const setQuickViewProduct = useCartStore((s) => s.setQuickViewProduct);
  const hasDiscount = product.discountPercent > 0 && product.mrp > product.price;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.025, 0.25) }}
      whileHover={{ y: -4 }}
      onClick={() => setQuickViewProduct(product)}
      className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white p-3 shadow-card transition-shadow hover:border-gray-200 hover:shadow-cardHover"
    >
      {/* Image frame */}
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F7F8FA]">
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = "/products/prod-tomatoes.svg";
          }}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {hasDiscount && (
          <span className="absolute left-2 top-2 rounded-md bg-[#0C831F] px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide text-white shadow-sm">
            {product.discountPercent}% OFF
          </span>
        )}

        <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-md bg-white/95 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-[#1C1C1C] shadow-sm backdrop-blur">
          <Clock className="h-2.5 w-2.5 text-[#0C831F]" />
          {product.etaMinutes} MINS
        </span>

        {product.tags.includes("high-protein") && (
          <span className="absolute right-2 top-2 rounded-md bg-[#F8CB46] px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-[#1C1C1C]">
            Protein
          </span>
        )}
      </div>

      {/* Product info */}
      <div className="mt-3 flex flex-1 flex-col">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
          {product.brand}
        </p>
        <h3 className="mt-0.5 line-clamp-2 min-h-[38px] text-[13.5px] font-bold leading-snug text-[#1C1C1C] sm:text-sm">
          {product.name}
        </h3>
        <p className="mt-1 text-xs font-medium text-[#6B7280]">{product.unit}</p>

        {/* Price + Action */}
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="leading-tight">
            <p className="text-sm font-extrabold tabular-nums text-[#1C1C1C] sm:text-[15px]">
              {formatINR(product.price)}
            </p>
            {hasDiscount ? (
              <p className="text-[11px] font-medium tabular-nums text-[#6B7280] line-through">
                {formatINR(product.mrp)}
              </p>
            ) : (
              <p className="text-[11px] text-transparent select-none">₹0</p>
            )}
          </div>
          <AddStepper product={product} size="sm" />
        </div>
      </div>
    </motion.article>
  );
}
