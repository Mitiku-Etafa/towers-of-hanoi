export function SkeletonBox({ className = "" }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-indigo-400/15 ${className}`}
      aria-hidden="true"
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <SkeletonBox className="h-44 w-full rounded-3xl" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SkeletonBox className="h-24" />
        <SkeletonBox className="h-24" />
        <SkeletonBox className="h-24" />
        <SkeletonBox className="h-24" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="space-y-3 p-6">
      {Array.from({ length: rows }).map((_, idx) => (
        <SkeletonBox key={idx} className="h-12 w-full" />
      ))}
    </div>
  );
}
