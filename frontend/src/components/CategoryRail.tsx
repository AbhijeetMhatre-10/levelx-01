import { motion } from "framer-motion";
import {
  Carrot,
  Coffee,
  Croissant,
  Flame,
  LayoutGrid,
  Milk,
  Wheat,
} from "lucide-react";
import type { CategorySummary } from "../types";

interface CategoryRailProps {
  categories: CategorySummary[];
  activeCategory: string;
  onSelect: (category: string) => void;
}

const ICONS: Record<string, typeof LayoutGrid> = {
  carrot: Carrot,
  milk: Milk,
  flame: Flame,
  wheat: Wheat,
  coffee: Coffee,
  croissant: Croissant,
};

export function CategoryRail({ categories, activeCategory, onSelect }: CategoryRailProps) {
  const allItems = [
    { name: "All", shortName: "All Items", icon: "all", accent: "#F3F4F6", count: categories.reduce((s, c) => s + c.count, 0) },
    ...categories,
  ];

  return (
    <div className="sticky top-[65px] z-30 border-b border-gray-100 bg-white/95 backdrop-blur-md sm:top-[61px]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto py-3">
          {allItems.map((cat) => {
            const isActive = activeCategory === cat.name;
            const Icon = ICONS[cat.icon] || LayoutGrid;
            return (
              <motion.button
                key={cat.name}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onSelect(cat.name)}
                className={`relative flex shrink-0 items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  isActive
                    ? "bg-[#1C1C1C] text-white shadow-sm"
                    : "bg-[#F7F8FA] text-[#1C1C1C] hover:bg-gray-100"
                }`}
              >
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-lg"
                  style={{
                    backgroundColor: isActive ? "#F8CB46" : cat.accent,
                    color: "#1C1C1C",
                  }}
                >
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span>{cat.shortName}</span>
                {cat.count > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                      isActive ? "bg-white/15 text-white" : "bg-white text-[#6B7280]"
                    }`}
                  >
                    {cat.count}
                  </span>
                )}
                {isActive && (
                  <motion.span
                    layoutId="active-cat-underline"
                    className="absolute -bottom-3 left-3 right-3 h-[3px] rounded-full bg-[#F8CB46]"
                    transition={{ type: "spring", stiffness: 500, damping: 32 }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
