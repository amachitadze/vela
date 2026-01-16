"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import Script from "next/script"
import { useMediaQuery } from "@/hooks/use-media-query"
import { useAuthStore } from "@/lib/auth-store"
import HowItWorks from "@/components/how-it-works"
import CategoryGrid from "@/components/category-grid"
import DailyDeals from "@/components/daily-deals"
import RecipeSuggestions from "@/components/recipe-suggestions"
import NearbyMarkets from "@/components/nearby-markets"
import SearchBar from "@/components/search-bar"

export default function Home() {
  const router = useRouter()
  const isMobile = useMediaQuery("(max-width: 768px)")
  const { isAuthenticated } = useAuthStore()

  // Redirect mobile users to create-list page only if authenticated
  useEffect(() => {
    if (isMobile && isAuthenticated) {
      router.push("/create-list")
    }
  }, [isMobile, router, isAuthenticated])

  // If mobile and authenticated, return null to avoid flash of content before redirect
  if (isMobile && isAuthenticated) {
    return null
  }

  // Structured data for SEO
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "VELA",
    url: "https://vela.com",
    potentialAction: {
      "@type": "SearchAction",
      target: "https://vela.com/search?q={search_term_string}",
      "query-input": "required name=search_term_string",
    },
    description: "Compare prices across Spanish supermarkets and save money on your grocery shopping with VELA",
  }

  return (
    <>
      <Script
        id="structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center mx-auto max-w-2xl">
          <h1 className="text-3xl font-bold mb-2">Find the Best Prices</h1>
          <p className="text-muted-foreground mb-6">Compare prices across supermarkets and save on your groceries</p>
          <SearchBar />
        </div>

        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Popular Categories</h2>
          <CategoryGrid />
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Today's Best Deals</h2>
          <DailyDeals />
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">How It Works</h2>
          <HowItWorks />
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Recipe Suggestions</h2>
          <RecipeSuggestions />
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-6">Nearby Markets</h2>
          <NearbyMarkets />
        </section>
      </main>
    </>
  )
}
