export function ListSkeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-label="Loading">
      <div className="h-32 rounded-xl bg-gray-200/70" />
      <div className="h-32 rounded-xl bg-gray-200/70" />
      <div className="h-32 rounded-xl bg-gray-200/70" />
    </div>
  );
}
