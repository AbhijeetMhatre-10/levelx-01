export function ProductGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-2xl border border-gray-100 bg-white p-3">
          <div className="shimmer aspect-square w-full rounded-xl" />
          <div className="shimmer mt-3 h-3 w-16 rounded" />
          <div className="shimmer mt-2 h-4 w-full rounded" />
          <div className="shimmer mt-1.5 h-3 w-1/2 rounded" />
          <div className="mt-4 flex items-center justify-between">
            <div className="shimmer h-5 w-12 rounded" />
            <div className="shimmer h-8 w-20 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function RecipeRoverSkeleton() {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-emerald-100 bg-[#F7F8FA] p-5">
        <div className="flex items-center gap-2">
          <div className="shimmer h-5 w-24 rounded-full" />
          <div className="shimmer h-5 w-20 rounded-full" />
        </div>
        <div className="shimmer mt-3 h-7 w-2/3 rounded-lg" />
        <div className="shimmer mt-2 h-4 w-full rounded" />
        <div className="mt-4 grid grid-cols-4 gap-2.5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="shimmer h-14 rounded-xl" />
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="shimmer h-4 w-48 rounded" />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3 rounded-xl border border-gray-100 p-2.5">
            <div className="shimmer h-5 w-5 rounded-md" />
            <div className="shimmer h-12 w-12 rounded-lg" />
            <div className="flex-1 space-y-1.5">
              <div className="shimmer h-4 w-1/2 rounded" />
              <div className="shimmer h-3 w-1/3 rounded" />
            </div>
            <div className="shimmer h-5 w-12 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
