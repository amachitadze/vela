"use client"

import Script from "next/script"
import HowItWorks from "@/components/how-it-works"
import CategoryGrid from "@/components/category-grid"
import DailyDeals from "@/components/daily-deals"
import RecipeSuggestions from "@/components/recipe-suggestions"
import NearbyMarkets from "@/components/nearby-markets"
import SearchBar from "@/components/search-bar"

export default function Home() {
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
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <div className="relative mb-12 overflow-hidden rounded-3xl border border-green-100 bg-gradient-to-b from-green-50 via-green-50/60 to-white px-4 py-10 text-center sm:px-8 sm:py-14">
          <div className="mx-auto max-w-2xl">
            <h1 className="mb-3 text-3xl font-bold sm:text-4xl md:text-5xl">Find the Best Prices</h1>
            <p className="mb-8 text-base text-muted-foreground sm:text-lg">
              Compare prices across supermarkets and save on your groceries
            </p>
            <SearchBar />
          </div>
        </div>

        <section className="mb-12">
          <h2 className="mb-6 text-2xl font-semibold">Popular Categories</h2>
          <CategoryGrid />
        </section>

        <section className="mb-12">
          <h2 className="mb-6 text-2xl font-semibold">Today's Best Deals</h2>
          <DailyDeals />
        </section>

        <section className="mb-12" aria-label="How It Works">
          <HowItWorks />
        </section>

        <section className="mb-12" aria-label="Recipe Suggestions">
          <RecipeSuggestions />
        </section>

        <section aria-label="Nearby Markets">
          <NearbyMarkets />
        </section>
      </div>
    </>
  )
}
