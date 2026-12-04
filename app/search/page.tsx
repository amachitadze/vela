import { Suspense } from "react"
import type { Metadata } from "next"
import SearchResults from "@/components/search-results"
import SearchFilters from "@/components/search-filters"
import { Skeleton } from "@/components/ui/skeleton"
import SearchBar from "@/components/search-bar"

export const metadata: Metadata = {
  title: "Search Products - Vela",
  description: "Search and compare prices across major Spanish supermarkets",
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams
  const query = typeof params.q === "string" ? params.q : ""
  const category = typeof params.category === "string" ? params.category : ""

  return (
    <div className="container mx-auto px-4 py-6 sm:py-8">
      <div className="relative z-20 mb-6 rounded-3xl bg-gradient-to-br from-green-950 via-green-900 to-green-700 p-4 sm:p-6">
        <h1 className="mb-4 text-2xl font-bold text-white sm:text-3xl">
          {query ? `Results for "${query}"` : category ? category.charAt(0).toUpperCase() + category.slice(1) : "All Products"}
        </h1>
        <SearchBar initialQuery={query} showBarcodeScanner />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
        <div className="md:col-span-1">
          <SearchFilters />
        </div>
        <div className="md:col-span-3">
          <Suspense fallback={<SearchResultsSkeleton />}>
            <SearchResults query={query} category={category} />
          </Suspense>
        </div>
      </div>
    </div>
  )
}

function SearchResultsSkeleton() {
  return (
    <div className="space-y-4">
      {Array(6)
        .fill(0)
        .map((_, i) => (
          <div key={i} className="flex gap-4 rounded-2xl border bg-white p-4">
            <Skeleton className="h-24 w-24 rounded-xl" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <div className="flex gap-2 pt-2">
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-8 w-24" />
              </div>
            </div>
          </div>
        ))}
    </div>
  )
}
