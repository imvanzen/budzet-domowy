import { Skeleton } from "@heroui/skeleton";

export default function Loading() {
  return (
    <div
      className="mx-auto max-w-5xl space-y-10 px-6 pt-6"
      role="status"
      aria-busy="true"
      aria-label="Ładowanie"
    >
      <Skeleton className="h-8 w-40 rounded-md" />
      <div className="divide-y divide-divider">
        {[1, 2, 3, 4, 5].map((row) => (
          <div key={row} className="flex justify-between py-4">
            <Skeleton className="h-4 w-48 rounded-md" />
            <Skeleton className="h-4 w-20 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}
