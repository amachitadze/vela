import { Suspense } from "react"
import type { Metadata } from "next"
import SearchResults from "@/components/search-results"
import SearchFilters from "@/components/search-filters"
import { Skeleton } from "@/components/ui/skeleton"
import SearchBar from "@/components/search-bar"

export const metadata: Metadata = {
  title: "Search Products - Compare Precios",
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
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <SearchBar initialQuery={query} showBarcodeScanner />
      </div>

      <h1 className="text-2xl font-bold mb-6">
        {query ? `Search results for "${query}"` : category ? `Browse ${category}` : "All Products"}
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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
          <div key={i} className="flex gap-4 p-4 border rounded-lg">
            <Skeleton className="h-24 w-24 rounded-md" />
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
