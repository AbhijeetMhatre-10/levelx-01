import { AnimatePresence, motion } from "framer-motion";
import {
  Camera,
  Check,
  ChefHat,
  Clock,
  Flame,
  Image as ImageIcon,
  Loader2,
  Mic,
  MicOff,
  ShoppingCart,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { runRecipeRover } from "../lib/api";
import { formatINR } from "../lib/format";
import { useCartStore } from "../store/useCartStore";
import type { RecipeRoverResponse } from "../types";
import { RecipeRoverSkeleton } from "./Skeletons";

const SUGGESTIONS = [
  "Paneer Butter Masala for 2",
  "Quick 10-minute breakfast",
  "High-protein vegetarian dinner",
  "Homestyle dal tadka and rice",
  "Crispy paneer wraps",
  "10-min flatbread pizza",
];

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
}

type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionInstance;
  webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
};

export function RecipeRoverModal() {
  const roverOpen = useCartStore((s) => s.roverOpen);
  const initialQuery = useCartStore((s) => s.roverInitialQuery);
  const closeRover = useCartStore((s) => s.closeRover);
  const bulkAdd = useCartStore((s) => s.bulkAdd);
  const pushToast = useCartStore((s) => s.pushToast);

  const [query, setQuery] = useState("");
  const [servings, setServings] = useState(2);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RecipeRoverResponse | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [listening, setListening] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const executeSearch = async (overrideQuery?: string, overrideImage?: string | null) => {
    const q = (overrideQuery ?? query).trim();
    const img = overrideImage !== undefined ? overrideImage : imageBase64;
    if (!q && !img) {
      setError("Type a dish name, speak into the mic, or upload a food photo.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const data = await runRecipeRover({
        query: q,
        servings,
        imageBase64: img || undefined,
      });
      setResult(data);
      setSelectedIds(new Set(data.matchedProducts.map((m) => m.product.id)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate recipe right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (roverOpen && initialQuery) {
      setQuery(initialQuery);
      void executeSearch(initialQuery, null);
    }
    if (!roverOpen) {
      recognitionRef.current?.stop();
      setListening(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roverOpen, initialQuery]);

  const handleToggleVoice = () => {
    const win = window as SpeechWindow;
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      pushToast("Voice input isn't supported in this browser. Try Chrome or Edge.", "info");
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = "en-IN";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    recognitionRef.current = rec;

    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim() || "";
      if (transcript) {
        setQuery(transcript);
        pushToast(`Heard: "${transcript}"`, "info");
        void executeSearch(transcript);
      }
    };
    rec.onerror = () => {
      setListening(false);
      pushToast("Couldn't hear that clearly — please try again.", "error");
    };
    rec.onend = () => {
      setListening(false);
    };

    try {
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      pushToast("Please choose an image smaller than 4 MB.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : null;
      if (dataUrl) {
        setImageBase64(dataUrl);
        setImageName(file.name);
        pushToast("Photo ready — tap Generate or hit Enter!", "info");
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const toggleProduct = (productId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(productId)) next.delete(productId);
      else next.add(productId);
      return next;
    });
  };

  const selectedProducts = useMemo(() => {
    if (!result) return [];
    return result.matchedProducts
      .filter((m) => selectedIds.has(m.product.id))
      .map((m) => m.product);
  }, [result, selectedIds]);

  const selectedTotal = useMemo(
    () => selectedProducts.reduce((sum, p) => sum + p.price, 0),
    [selectedProducts]
  );

  const handleAddAll = () => {
    if (selectedProducts.length === 0) return;
    bulkAdd(selectedProducts);
  };

  return (
    <AnimatePresence>
      {roverOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeRover}
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="AI Recipe Rover"
            initial={{ opacity: 0, y: 48, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
          >
            {/* Header */}
            <div className="rover-gradient border-b border-emerald-200/70 px-5 py-4 sm:px-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="rover-gradient-strong flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-sm">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-extrabold tracking-tight text-[#1C1C1C]">
                        Recipe Rover
                      </h2>
                      <span className="rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#0C831F] ring-1 ring-emerald-200">
                        Gemini AI
                      </span>
                    </div>
                    <p className="text-xs font-medium text-[#4B5563]">
                      Speak, type, or upload a dish/fridge photo → instant cart
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close Recipe Rover"
                  onClick={closeRover}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-[#1C1C1C] transition-colors hover:bg-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Search bar with Mic + Camera */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void executeSearch();
                }}
                className="mt-4"
              >
                <div className="flex items-center gap-1.5 rounded-2xl border border-emerald-200 bg-white p-1.5 shadow-sm focus-within:border-[#0C831F] focus-within:ring-2 focus-within:ring-[#0C831F]/15">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder='e.g. "Paneer Butter Masala for 2"'
                    className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm font-medium text-[#1C1C1C] placeholder:text-[#6B7280] focus:outline-none"
                  />

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImagePick}
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title="Upload dish or fridge photo"
                    aria-label="Upload dish or fridge photo"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      imageBase64
                        ? "bg-[#FEF9C3] text-[#1C1C1C] ring-1 ring-amber-300"
                        : "bg-[#F7F8FA] text-[#4B5563] hover:bg-gray-200"
                    }`}
                  >
                    <Camera className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleVoice}
                    title={listening ? "Stop listening" : "Speak dish name"}
                    aria-label={listening ? "Stop listening" : "Speak dish name"}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all ${
                      listening
                        ? "animate-pulse bg-red-500 text-white shadow-sm"
                        : "bg-[#F7F8FA] text-[#4B5563] hover:bg-gray-200"
                    }`}
                  >
                    {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-[#0C831F] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#096818] disabled:opacity-60 sm:px-4 sm:text-sm"
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                    <span className="hidden sm:inline">Rover</span>
                  </button>
                </div>

                {/* Servings & image preview row */}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#4B5563]">
                    <Users className="h-3.5 w-3.5 text-[#0C831F]" />
                    <span>Servings:</span>
                    {[1, 2, 4].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setServings(num)}
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-colors ${
                          servings === num
                            ? "bg-[#1C1C1C] text-white"
                            : "bg-white/80 text-[#4B5563] hover:bg-white"
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>

                  {imageBase64 && (
                    <div className="inline-flex items-center gap-2 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1C1C1C] ring-1 ring-amber-200">
                      <img
                        src={imageBase64}
                        alt="Uploaded food preview"
                        className="h-5 w-5 rounded-full object-cover"
                      />
                      <span className="max-w-[140px] truncate">{imageName || "Photo attached"}</span>
                      <button
                        type="button"
                        aria-label="Remove photo"
                        onClick={() => {
                          setImageBase64(null);
                          setImageName(null);
                        }}
                        className="text-gray-400 hover:text-red-500"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              </form>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {error && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                  {error}
                </div>
              )}

              {loading ? (
                <RecipeRoverSkeleton />
              ) : result ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-5"
                >
                  {/* Recipe Card */}
                  <div className="rounded-2xl border border-gray-100 bg-[#F7F8FA] p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#0C831F] ring-1 ring-emerald-100">
                        <Clock className="h-3 w-3" />
                        {result.recipe.prepTime}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#1C1C1C] ring-1 ring-gray-200">
                        <Users className="h-3 w-3" />
                        Serves {result.recipe.servings}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF9C3] px-2.5 py-0.5 text-[11px] font-bold text-[#1C1C1C]">
                        <Flame className="h-3 w-3 text-amber-600" />
                        {result.recipe.difficulty}
                      </span>
                      {result.recipe.detectedFromImage && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                          <ImageIcon className="h-3 w-3" />
                          Photo analyzed
                        </span>
                      )}
                      <span className="ml-auto text-[10px] font-semibold uppercase tracking-wide text-[#6B7280]">
                        {result.recipe.source === "gemini" ? "Live Gemini" : "Smart Demo AI"}
                      </span>
                    </div>

                    <h3 className="mt-3 text-xl font-extrabold tracking-tight text-[#1C1C1C]">
                      {result.recipe.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#4B5563]">{result.recipe.description}</p>

                    {/* Macros */}
                    <div className="mt-4 grid grid-cols-4 gap-2">
                      {[
                        { label: "Calories", value: result.recipe.macros.calories },
                        { label: "Protein", value: result.recipe.macros.protein },
                        { label: "Carbs", value: result.recipe.macros.carbs },
                        { label: "Fat", value: result.recipe.macros.fat },
                      ].map((m) => (
                        <div
                          key={m.label}
                          className="rounded-xl bg-white p-2.5 text-center ring-1 ring-gray-100"
                        >
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-[#6B7280]">
                            {m.label}
                          </p>
                          <p className="mt-0.5 text-xs font-extrabold tabular-nums text-[#1C1C1C] sm:text-sm">
                            {m.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Matched Store Products */}
                  <div>
                    <div className="mb-2.5 flex items-center justify-between">
                      <h4 className="text-sm font-extrabold text-[#1C1C1C]">
                        Matched in-stock ingredients ({selectedProducts.length}/{result.matchedProducts.length})
                      </h4>
                      <button
                        type="button"
                        onClick={() => {
                          if (selectedIds.size === result.matchedProducts.length) {
                            setSelectedIds(new Set());
                          } else {
                            setSelectedIds(new Set(result.matchedProducts.map((m) => m.product.id)));
                          }
                        }}
                        className="text-xs font-bold text-[#0C831F] hover:underline"
                      >
                        {selectedIds.size === result.matchedProducts.length ? "Clear all" : "Select all"}
                      </button>
                    </div>

                    <div className="space-y-2">
                      {result.matchedProducts.map((item) => {
                        const checked = selectedIds.has(item.product.id);
                        return (
                          <button
                            key={item.product.id}
                            type="button"
                            onClick={() => toggleProduct(item.product.id)}
                            className={`flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition-all ${
                              checked
                                ? "border-[#0C831F]/40 bg-[#F2FBF4]"
                                : "border-gray-100 bg-white hover:bg-[#F7F8FA]"
                            }`}
                          >
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                checked
                                  ? "border-[#0C831F] bg-[#0C831F] text-white"
                                  : "border-gray-300 bg-white"
                              }`}
                            >
                              {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                            </span>
                            <img
                              src={item.product.imageUrl}
                              alt={item.product.name}
                              className="h-12 w-12 shrink-0 rounded-xl bg-white object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-bold text-[#1C1C1C]">
                                {item.product.name}
                              </p>
                              <p className="truncate text-[11px] font-medium text-[#6B7280]">
                                {item.product.unit} • matches “{item.ingredient}”
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-extrabold tabular-nums text-[#1C1C1C]">
                                {formatINR(item.product.price)}
                              </p>
                              {item.product.mrp > item.product.price && (
                                <p className="text-[10px] tabular-nums text-[#6B7280] line-through">
                                  {formatINR(item.product.mrp)}
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {result.unmatchedIngredients.length > 0 && (
                      <p className="mt-2.5 text-[11px] text-[#6B7280]">
                        Pantry check (not in store catalog): {result.unmatchedIngredients.join(", ")}
                      </p>
                    )}
                  </div>

                  {/* Quick Steps */}
                  <div className="rounded-2xl border border-gray-100 bg-white p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <ChefHat className="h-4 w-4 text-[#0C831F]" />
                      <h4 className="text-sm font-extrabold text-[#1C1C1C]">Step-by-step method</h4>
                    </div>
                    <ol className="space-y-2.5">
                      {result.recipe.steps.map((step, idx) => (
                        <li key={idx} className="flex gap-3 text-sm text-[#374151]">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FEF9C3] text-xs font-extrabold text-[#1C1C1C]">
                            {idx + 1}
                          </span>
                          <span className="leading-relaxed">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </motion.div>
              ) : (
                <div className="py-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-[#6B7280]">
                    Try asking Recipe Rover
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setQuery(s);
                          void executeSearch(s);
                        }}
                        className="flex items-center justify-between rounded-2xl border border-gray-100 bg-[#F7F8FA] px-4 py-3 text-left text-sm font-semibold text-[#1C1C1C] transition-all hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-[#F2FBF4]"
                      >
                        <span>{s}</span>
                        <Sparkles className="h-3.5 w-3.5 text-[#0C831F]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer: 1-Click Add All Ingredients */}
            {result && result.matchedProducts.length > 0 && (
              <div className="border-t border-gray-100 bg-white px-5 py-4 sm:px-6">
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={selectedProducts.length === 0}
                  onClick={handleAddAll}
                  className="flex w-full items-center justify-between rounded-2xl bg-[#0C831F] px-5 py-3.5 text-white shadow-sm transition-colors hover:bg-[#096818] disabled:bg-gray-200 disabled:text-gray-500"
                >
                  <span className="inline-flex items-center gap-2 text-sm font-extrabold">
                    <ShoppingCart className="h-4.5 w-4.5" />
                    Add All {selectedProducts.length} Ingredient{selectedProducts.length === 1 ? "" : "s"} to Cart
                  </span>
                  <span className="rounded-lg bg-white/20 px-2.5 py-1 text-sm font-extrabold tabular-nums">
                    {formatINR(selectedTotal)}
                  </span>
                </motion.button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
