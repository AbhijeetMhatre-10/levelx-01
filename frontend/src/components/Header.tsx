import { AnimatePresence, motion } from "framer-motion";
import { MapPin, Search, ShoppingBag, Sparkles, X, Zap } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatINR } from "../lib/format";
import { useCartStore } from "../store/useCartStore";
import type { Product } from "../types";

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  allProducts: Product[];
}

const SEARCH_HINTS = ["Paneer", "Milk", "Eggs", "Basmati Rice", "Cold Coffee", "Chips", "Pizza Base"];

export function Header({ searchQuery, onSearchChange, allProducts }: HeaderProps) {
  const items = useCartStore((s) => s.items);
  const bounceKey = useCartStore((s) => s.bounceKey);
  const setCartOpen = useCartStore((s) => s.setCartOpen);
  const openRover = useCartStore((s) => s.openRover);
  const setQuickViewProduct = useCartStore((s) => s.setQuickViewProduct);

  const [focused, setFocused] = useState(false);
  const [hintIdx, setHintIdx] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setHintIdx((i) => (i + 1) % SEARCH_HINTS.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const totalCount = useMemo(
    () => Object.values(items).reduce((sum, entry) => sum + entry.quantity, 0),
    [items]
  );
  const totalAmount = useMemo(
    () => Object.values(items).reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0),
    [items]
  );

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allProducts
      .filter((p) =>
        `${p.name} ${p.brand} ${p.category} ${(p.keywords || []).join(" ")}`.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [allProducts, searchQuery]);

  return (
    <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:flex-nowrap sm:gap-5 sm:px-6">
        {/* Brand + ETA */}
        <div className="flex items-center gap-3 sm:gap-4">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onSearchChange("");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex items-center gap-2 focus:outline-none"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F8CB46] text-[#1C1C1C] shadow-sm">
              <Zap className="h-5 w-5 fill-[#1C1C1C]" />
            </div>
            <div className="leading-none">
              <span className="text-lg font-extrabold tracking-tight text-[#1C1C1C]">
                Zap<span className="text-[#0C831F]">Cart</span>
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Instant
              </span>
            </div>
          </a>

          <div className="hidden h-7 w-px bg-gray-200 md:block" />

          <div className="flex items-center gap-1.5 rounded-full bg-[#F7F8FA] px-3 py-1.5 text-xs font-medium text-[#1C1C1C] ring-1 ring-gray-200/70">
            <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-[#0C831F]" />
            <span className="font-bold">Delivery in 8 mins</span>
            <span className="hidden text-gray-300 sm:inline">•</span>
            <span className="hidden items-center gap-1 text-[#6B7280] sm:inline-flex">
              <MapPin className="h-3 w-3" />
              Pune
            </span>
          </div>
        </div>

        {/* Live search bar */}
        <div ref={wrapRef} className="relative order-3 w-full sm:order-none sm:flex-1">
          <div
            className={`flex items-center gap-2.5 rounded-xl border bg-[#F7F8FA] px-3.5 py-2.5 transition-all ${
              focused
                ? "border-[#1C1C1C]/25 bg-white shadow-sm ring-2 ring-[#F8CB46]/30"
                : "border-gray-200/80 hover:border-gray-300"
            }`}
          >
            <Search className="h-4 w-4 shrink-0 text-[#6B7280]" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setFocused(true)}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={`Search "${SEARCH_HINTS[hintIdx]}"`}
              className="w-full bg-transparent text-sm font-medium text-[#1C1C1C] placeholder:text-[#6B7280] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => onSearchChange("")}
                className="rounded-full p-0.5 text-gray-400 transition-colors hover:bg-gray-200/70 hover:text-[#1C1C1C]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <AnimatePresence>
            {focused && searchQuery.trim().length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.16 }}
                className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-2xl border border-gray-100 bg-white p-2 shadow-xl"
              >
                {suggestions.length > 0 ? (
                  <>
                    {suggestions.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setQuickViewProduct(p);
                          setFocused(false);
                        }}
                        className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[#F7F8FA]"
                      >
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="h-10 w-10 rounded-lg bg-[#F7F8FA] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#1C1C1C]">{p.name}</p>
                          <p className="text-xs text-[#6B7280]">
                            {p.brand} • {p.unit}
                          </p>
                        </div>
                        <span className="text-sm font-bold tabular-nums text-[#1C1C1C]">
                          {formatINR(p.price)}
                        </span>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        openRover(searchQuery);
                        setFocused(false);
                      }}
                      className="rover-gradient mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[#1C1C1C] transition-opacity hover:opacity-90"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#0C831F]" />
                      Ask Recipe Rover for “{searchQuery.trim()}”
                    </button>
                  </>
                ) : (
                  <div className="px-3 py-4 text-center">
                    <p className="text-sm text-[#6B7280]">No exact match found.</p>
                    <button
                      type="button"
                      onClick={() => {
                        openRover(searchQuery);
                        setFocused(false);
                      }}
                      className="rover-gradient mt-2 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-[#1C1C1C]"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#0C831F]" />
                      Try “{searchQuery.trim()}” in Recipe Rover
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Actions */}
        <div className="ml-auto flex items-center gap-2.5 sm:ml-0">
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => openRover("")}
            className="rover-gradient inline-flex items-center gap-1.5 rounded-xl border border-emerald-200/80 px-3 py-2 text-xs font-bold text-[#1C1C1C] shadow-sm transition-shadow hover:shadow sm:px-3.5 sm:text-sm"
          >
            <Sparkles className="h-4 w-4 text-[#0C831F]" />
            <span>Recipe Rover</span>
            <span className="hidden rounded-full bg-[#0C831F] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white lg:inline">
              AI
            </span>
          </motion.button>

          <motion.button
            key={bounceKey}
            type="button"
            initial={bounceKey > 0 ? { scale: 1.08 } : false}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 18 }}
            onClick={() => setCartOpen(true)}
            className={`relative inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold transition-colors ${
              totalCount > 0
                ? "bg-[#0C831F] text-white shadow-sm hover:bg-[#096818]"
                : "bg-[#F7F8FA] text-[#1C1C1C] ring-1 ring-gray-200 hover:bg-gray-100"
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            {totalCount > 0 ? (
              <span className="tabular-nums">
                {totalCount} <span className="hidden sm:inline">• {formatINR(totalAmount)}</span>
              </span>
            ) : (
              <span className="hidden sm:inline">Cart</span>
            )}
          </motion.button>
        </div>
      </div>
    </header>
  );
}
