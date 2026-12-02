"use client"

import Script from "next/script"
import HowItWorks from "@/components/how-it-works"
import CategoryGrid from "@/components/category-grid"
import DailyDeals from "@/components/daily-deals"
import RecipeSuggestions from "@/components/recipe-suggestions"
import NearbyMarkets from "@/components/nearby-markets"
import HomeHero, { SectionHeader } from "@/components/home-hero"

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
      <div className="container mx-auto px-4 py-4 sm:py-8">
        <HomeHero />

        <section className="mb-14 sm:mb-16">
          <SectionHeader title="Popular Categories" subtitle="Jump straight to what you buy most" href="/categories" />
          <CategoryGrid />
        </section>

        <section className="mb-14 sm:mb-16">
          <SectionHeader title="Today's Best Deals" subtitle="Biggest discounts across supermarkets right now" href="/deals" />
          <DailyDeals />
        </section>

        <section className="mb-14 sm:mb-16" aria-label="How It Works">
          <HowItWorks />
        </section>

        <section className="mb-14 sm:mb-16" aria-label="Recipe Suggestions">
          <RecipeSuggestions />
        </section>

        <section className="mb-6" aria-label="Nearby Markets">
          <NearbyMarkets />
        </section>
      </div>
    </>
  )
}
