import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <Skeleton className="h-6 w-24 mb-6" />

      <Skeleton className="h-10 w-3/4 mb-2" />
      <Skeleton className="h-4 w-1/2 mb-8" />

      <Skeleton className="h-16 w-full rounded-lg mb-8" />

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array(12)
          .fill(0)
          .map((_, i) => (
            <div key={i} className="overflow-hidden">
              <Skeleton className="w-full h-48 mb-4" />
              <Skeleton className="h-5 w-3/4 mb-2" />
              <div className="flex justify-between mb-2">
                <div>
                  <Skeleton className="h-3 w-16 mb-1" />
                  <Skeleton className="h-5 w-20" />
                </div>
                <Skeleton className="h-4 w-24" />
              </div>
              <Skeleton className="h-3 w-24 mt-2" />
            </div>
          ))}
      </div>
    </div>
  )
}
