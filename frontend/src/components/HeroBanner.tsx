import { motion } from "framer-motion";
import { ArrowRight, Camera, Clock, Mic, Sparkles, Zap } from "lucide-react";
import { useCartStore } from "../store/useCartStore";

interface HeroBannerProps {
  onBrowseDeals: () => void;
}

const QUICK_PROMPTS = ["Paneer Butter Masala", "10-min Breakfast", "High-protein Dinner"];

export function HeroBanner({ onBrowseDeals }: HeroBannerProps) {
  const openRover = useCartStore((s) => s.openRover);

  return (
    <section className="mx-auto max-w-7xl px-4 pb-2 pt-5 sm:px-6 sm:pt-7">
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Main Retail Hero */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="relative overflow-hidden rounded-3xl bg-[#F8CB46] p-6 sm:p-8 lg:col-span-7"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-52 w-52 rounded-full bg-white/25 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 right-12 h-40 w-40 rounded-full bg-[#0C831F]/15 blur-2xl" />

          <div className="relative z-10 flex h-full flex-col justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1C1C] px-3 py-1 text-[11px] font-bold tracking-wide text-[#F8CB46]">
                <Zap className="h-3 w-3 fill-[#F8CB46]" />
                <span>DELIVERED IN 8 MINUTES</span>
              </div>

              <h1 className="mt-4 max-w-lg text-3xl font-extrabold leading-[1.1] tracking-tight text-[#1C1C1C] sm:text-4xl">
                Groceries in minutes, fresh from Pune dark stores.
              </h1>
              <p className="mt-2.5 max-w-md text-sm font-medium leading-relaxed text-[#1C1C1C]/75 sm:text-[15px]">
                Farm produce, Amul dairy, pantry staples, and late-night cravings—with{" "}
                <span className="font-bold text-[#1C1C1C]">₹50 off</span> using code{" "}
                <span className="rounded bg-white/75 px-1.5 py-0.5 font-bold tracking-wide text-[#0C831F]">
                  ZAP50
                </span>
                .
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={onBrowseDeals}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1C1C1C] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-black"
              >
                Shop essentials
                <ArrowRight className="h-4 w-4" />
              </motion.button>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C1C1C]/75">
                <Clock className="h-3.5 w-3.5" />
                Free delivery over ₹199
              </span>
            </div>
          </div>
        </motion.div>

        {/* Interactive AI Recipe Rover CTA Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="rover-gradient relative flex flex-col justify-between overflow-hidden rounded-3xl border border-emerald-200/80 p-6 sm:p-7 lg:col-span-5"
        >
          <div className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-full bg-amber-300/30 blur-2xl" />

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-[#0C831F] shadow-sm ring-1 ring-emerald-200/70">
                <Sparkles className="h-3.5 w-3.5" />
                AI RECIPE ROVER
              </span>
              <div className="flex items-center gap-1.5 text-[#1C1C1C]/60">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/80" title="Voice input supported">
                  <Mic className="h-3.5 w-3.5" />
                </span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/80" title="Photo scan supported">
                  <Camera className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>

            <h2 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-[#1C1C1C]">
              Craving a dish? Turn it into a cart in 1 tap.
            </h2>
            <p className="mt-2 text-sm text-[#4B5563]">
              Type, speak, or snap a fridge photo—we generate the recipe, macros, and match every in-stock ingredient.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => openRover(prompt)}
                  className="rounded-full border border-emerald-200/90 bg-white/85 px-3 py-1 text-xs font-semibold text-[#1C1C1C] transition-all hover:-translate-y-0.5 hover:border-[#0C831F] hover:bg-white hover:text-[#0C831F]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => openRover("")}
            className="relative z-10 mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0C831F] px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#096818]"
          >
            <Sparkles className="h-4 w-4" />
            Launch Recipe Rover
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
