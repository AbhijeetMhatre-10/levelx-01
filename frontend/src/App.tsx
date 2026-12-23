import { motion } from "framer-motion";
import { RotateCcw, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CategoryRail } from "./components/CategoryRail";
import { CartDrawer } from "./components/CartDrawer";
import { FloatingCartPill } from "./components/FloatingCartPill";
import { Header } from "./components/Header";
import { HeroBanner } from "./components/HeroBanner";
import { OrderTrackerModal } from "./components/OrderTrackerModal";
import { PairedStrip } from "./components/PairedStrip";
import { ProductCard } from "./components/ProductCard";
import { ProductQuickView } from "./components/ProductQuickView";
import { RecipeRoverModal } from "./components/RecipeRoverModal";
import { ProductGridSkeleton } from "./components/Skeletons";
import { ToastStack } from "./components/Toast";
import { fetchCategories, fetchProducts } from "./lib/api";
import { useCartStore } from "./store/useCartStore";
import type { CategorySummary, Product } from "./types";

export default function App() {
  const openRover = useCartStore((s) => s.openRover);

  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [displayedProducts, setDisplayedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const catalogRef = useRef<HTMLElement>(null);

  // Initial load: categories + full catalog for instant search dropdown & quick-adds
  useEffect(() => {
    let active = true;
    Promise.all([fetchCategories(), fetchProducts({ limit: 60 })])
      .then(([cats, prods]) => {
        if (!active) return;
        setCategories(cats);
        setAllProducts(prods);
        setDisplayedProducts(prods);
        setApiError(null);
      })
      .catch((err) => {
        if (!active) return;
        setApiError(
          err instanceof Error
            ? `Backend unreachable (${err.message}). Start /backend on port 3000.`
            : "Backend unreachable."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Re-query backend when category or search changes
  useEffect(() => {
    if (allProducts.length === 0 && loading) return;
    const timer = window.setTimeout(() => {
      fetchProducts({
        category: activeCategory,
        search: searchQuery,
        limit: 60,
      })
        .then((prods) => {
          setDisplayedProducts(prods);
          setApiError(null);
        })
        .catch(() => {
          // keep previous list if transient
        });
    }, 140);
    return () => window.clearTimeout(timer);
  }, [activeCategory, searchQuery, allProducts.length, loading]);

  const bestsellers = useMemo(
    () => allProducts.filter((p) => p.tags.includes("bestseller")).slice(0, 6),
    [allProducts]
  );

  const heading = searchQuery.trim()
    ? `Results for “${searchQuery.trim()}”`
    : activeCategory === "All"
      ? "Fresh staples & daily essentials"
      : activeCategory;

  return (
    <div id="top" className="min-h-screen bg-white pb-24">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        allProducts={allProducts}
      />

      <main>
        <HeroBanner
          onBrowseDeals={() => {
            catalogRef.current?.scrollIntoView({ behavior: "smooth" });
          }}
        />

        <PairedStrip title="Frequently paired for your kitchen" />

        <div className="mt-6">
          <CategoryRail
            categories={categories}
            activeCategory={activeCategory}
            onSelect={(cat) => {
              setActiveCategory(cat);
              catalogRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          />
        </div>

        <section
          ref={catalogRef}
          className="mx-auto max-w-7xl scroll-mt-[130px] px-4 py-6 sm:px-6 sm:py-8"
        >
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-[#1C1C1C] sm:text-2xl">
                {heading}
              </h2>
              {!loading && !apiError && (
                <p className="mt-0.5 text-xs font-medium text-[#6B7280] tabular-nums">
                  Showing {displayedProducts.length} product{displayedProducts.length === 1 ? "" : "s"} •
                  Delivered in 8 mins
                </p>
              )}
            </div>

            {(activeCategory !== "All" || searchQuery.trim()) && (
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("All");
                  setSearchQuery("");
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F8FA] px-3 py-1.5 text-xs font-bold text-[#1C1C1C] ring-1 ring-gray-200 hover:bg-gray-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset filters
              </button>
            )}
          </div>

          {apiError ? (
            <div className="rounded-3xl border border-amber-200 bg-[#FFFBEB] p-8 text-center">
              <h3 className="text-base font-extrabold text-[#1C1C1C]">Can't reach the ZapCart API</h3>
              <p className="mt-1 text-sm text-[#6B7280]">{apiError}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-4 rounded-xl bg-[#0C831F] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#096818]"
              >
                Retry
              </button>
            </div>
          ) : loading ? (
            <ProductGridSkeleton count={10} />
          ) : displayedProducts.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl border border-gray-100 bg-[#F7F8FA] px-6 py-12 text-center"
            >
              <p className="text-base font-extrabold text-[#1C1C1C]">No matching products found</p>
              <p className="mt-1 text-sm text-[#6B7280]">
                Try clearing your search, or let Recipe Rover build a meal from your craving.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory("All");
                    setSearchQuery("");
                  }}
                  className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#1C1C1C] ring-1 ring-gray-200 hover:bg-gray-50"
                >
                  Show all items
                </button>
                <button
                  type="button"
                  onClick={() => openRover(searchQuery)}
                  className="rover-gradient inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 px-4 py-2.5 text-sm font-bold text-[#1C1C1C]"
                >
                  <Sparkles className="h-4 w-4 text-[#0C831F]" />
                  Ask Recipe Rover
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {displayedProducts.map((product, idx) => (
                <ProductCard key={product.id} product={product} index={idx} />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="mt-8 border-t border-gray-100 bg-[#F7F8FA]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-[#6B7280] sm:flex-row sm:px-6">
          <p className="font-semibold text-[#1C1C1C]">
            Zap<span className="text-[#0C831F]">Cart</span> — 8-minute groceries with AI Recipe Rover
          </p>
          <p>Demo quick-commerce app • Try promo code <strong className="text-[#0C831F]">ZAP50</strong> at checkout</p>
        </div>
      </footer>

      {/* Overlays & Global UI */}
      <FloatingCartPill />
      <CartDrawer quickAddProducts={bestsellers} />
      <ProductQuickView />
      <RecipeRoverModal />
      <OrderTrackerModal />
      <ToastStack />
    </div>
  );
}
