import { AnimatePresence, motion } from "framer-motion";
import { Clock, Globe, PackageCheck, ShieldCheck, X } from "lucide-react";
import { formatINR } from "../lib/format";
import { useCartStore } from "../store/useCartStore";
import { AddStepper } from "./AddStepper";

export function ProductQuickView() {
  const product = useCartStore((s) => s.quickViewProduct);
  const setQuickViewProduct = useCartStore((s) => s.setQuickViewProduct);

  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQuickViewProduct(null)}
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-7"
          >
            <button
              type="button"
              aria-label="Close quick view"
              onClick={() => setQuickViewProduct(null)}
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#F7F8FA] text-[#1C1C1C] transition-colors hover:bg-gray-200"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#F7F8FA]">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
                {product.discountPercent > 0 && (
                  <span className="absolute left-3 top-3 rounded-lg bg-[#0C831F] px-2 py-1 text-xs font-extrabold text-white">
                    {product.discountPercent}% OFF
                  </span>
                )}
              </div>

              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF9C3] px-2.5 py-0.5 text-[11px] font-bold text-[#1C1C1C]">
                    <Clock className="h-3 w-3 text-[#0C831F]" />
                    {product.etaMinutes} MINS
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                    {product.brand}
                  </span>
                </div>

                <h2 className="mt-2.5 text-xl font-extrabold leading-tight text-[#1C1C1C]">
                  {product.name}
                </h2>
                <p className="mt-1 text-sm font-medium text-[#6B7280]">{product.unit}</p>

                <div className="mt-4 flex items-center gap-2.5">
                  <span className="text-2xl font-extrabold tabular-nums text-[#1C1C1C]">
                    {formatINR(product.price)}
                  </span>
                  {product.mrp > product.price && (
                    <>
                      <span className="text-sm font-medium tabular-nums text-[#6B7280] line-through">
                        MRP {formatINR(product.mrp)}
                      </span>
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-[#0C831F]">
                        Save {formatINR(product.mrp - product.price)}
                      </span>
                    </>
                  )}
                </div>

                {product.description && (
                  <p className="mt-4 text-sm leading-relaxed text-[#4B5563]">{product.description}</p>
                )}

                {/* Product metadata inspired by Blinkit PDP */}
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-2 rounded-xl bg-[#F7F8FA] p-2.5">
                    <PackageCheck className="h-4 w-4 text-[#0C831F]" />
                    <div>
                      <p className="text-[10px] font-semibold uppercase text-[#6B7280]">Stock</p>
                      <p className="font-bold text-[#1C1C1C] tabular-nums">{product.stock} left</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-[#F7F8FA] p-2.5">
                    <Globe className="h-4 w-4 text-[#0C831F]" />
                    <div>
                      <p className="text-[10px] font-semibold uppercase text-[#6B7280]">Origin</p>
                      <p className="font-bold text-[#1C1C1C]">{product.countryOfOrigin || "India"}</p>
                    </div>
                  </div>
                  {product.shelfLife && (
                    <div className="col-span-2 flex items-center gap-2 rounded-xl bg-[#F7F8FA] p-2.5">
                      <ShieldCheck className="h-4 w-4 text-[#0C831F]" />
                      <div>
                        <p className="text-[10px] font-semibold uppercase text-[#6B7280]">Shelf Life</p>
                        <p className="font-bold text-[#1C1C1C]">{product.shelfLife}</p>
                      </div>
                    </div>
                  )}
                </div>

                {product.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {product.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-gray-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#6B7280]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-gray-100 pt-4">
                  <span className="text-xs font-medium text-[#6B7280]">Inclusive of all taxes</span>
                  <AddStepper product={product} size="md" />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
