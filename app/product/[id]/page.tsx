"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import Script from "next/script"
import { useParams } from "next/navigation"
import {
  Heart,
  ShoppingCart,
  Share2,
  ArrowLeft,
  ExternalLink,
  Tag,
  Star,
  StarHalf,
  MessageCircle,
  Leaf,
  ChevronRight,
  ChevronLeft,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"
import PriceHistoryChart from "@/components/price-history-chart"
import NutriScorePanel from "@/components/nutri-score-panel"
import ProductNutrition from "@/components/product-nutrition"
import SimilarProducts from "@/components/similar-products"
import ProductReviews from "@/components/product-reviews"
import RecipeSuggestions from "@/components/recipe-suggestions"
import { useAppStore } from "@/lib/store"
import { useTranslation } from "@/lib/translations"
import { getProductById } from "@/lib/catalog"
import { useCatalog } from "@/components/catalog-provider"

export default function ProductPage() {
  const params = useParams()
  const { toast } = useToast()
  const { addToFavorites, removeFromFavorites, isFavorite, addToShoppingList } = useAppStore()
  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("details")
  const [isMobile, setIsMobile] = useState(false)
  const [touchStart, setTouchStart] = useState(0)
  const [touchEnd, setTouchEnd] = useState(0)
  const tabsRef = useRef<HTMLDivElement>(null)
  const { t } = useTranslation()
  const { products: catalogProducts, source: catalogSource } = useCatalog()

  // Check if device is mobile
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }

    checkIfMobile()
    window.addEventListener("resize", checkIfMobile)

    return () => {
      window.removeEventListener("resize", checkIfMobile)
    }
  }, [])

  // Scroll tabs horizontally on mobile
  const scrollTabs = (direction: "left" | "right") => {
    if (tabsRef.current) {
      const scrollAmount = 150
      const currentScroll = tabsRef.current.scrollLeft

      tabsRef.current.scrollTo({
        left: direction === "left" ? currentScroll - scrollAmount : currentScroll + scrollAmount,
        behavior: "smooth",
      })
    }
  }

  // Handle swipe gestures for tabs
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return

    const swipeDistance = touchStart - touchEnd
    const minSwipeDistance = 50 // Minimum distance required for a swipe

    if (swipeDistance > minSwipeDistance) {
      // Swipe left - go to next tab
      const tabs = ["details", "nutrition", "price-history", "yuka", "reviews"]
      const currentIndex = tabs.indexOf(activeTab)
      if (currentIndex < tabs.length - 1) {
        setActiveTab(tabs[currentIndex + 1])
      }
    }

    if (touchEnd - touchStart > minSwipeDistance) {
      // Swipe right - go to previous tab
      const tabs = ["details", "nutrition", "price-history", "yuka", "reviews"]
      const currentIndex = tabs.indexOf(activeTab)
      if (currentIndex > 0) {
        setActiveTab(tabs[currentIndex - 1])
      }
    }
  }

  useEffect(() => {
    // In a real app, we would fetch this from an API
    const id = Array.isArray(params.id) ? params.id[0] : params.id
    if (catalogSource === "loading") return
    const foundProduct = getProductById(id, catalogProducts)
    setProduct(foundProduct)
    setLoading(false)
  }, [params.id, catalogProducts, catalogSource])

  // Initialize activeTab with a default value
  useEffect(() => {
    setActiveTab("details")
  }, [])

  if (loading) {
    return <div className="container mx-auto px-4 py-8">{t ? t("common.loading") : "Loading..."}</div>
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold">{t ? t("common.not_found") : "Product not found"}</h1>
        <Link href="/search" className="text-primary hover:underline">
          {t ? t("common.back") : "Back"}
        </Link>
      </div>
    )
  }

  // Find the lowest price
  const lowestPrice = Math.min(...product.prices.map((p: any) => p.price))
  const highestPrice = Math.max(...product.prices.map((p: any) => p.price))
  const priceDifference = highestPrice - lowestPrice
  const potentialSavings = ((priceDifference / highestPrice) * 100).toFixed(0)

  const handleToggleFavorite = () => {
    if (isFavorite(product.id)) {
      removeFromFavorites(product.id)
      toast({
        title: t ? t("product.remove_from_favorites") : "Removed from favorites",
        description: `${product.name} ${t ? t("product.remove_from_favorites").toLowerCase() : "has been removed from your favorites"}.`,
      })
    } else {
      addToFavorites(product)
      toast({
        title: t ? t("product.add_to_favorites") : "Added to favorites",
        description: `${product.name} ${t ? t("product.add_to_favorites").toLowerCase() : "has been added to your favorites"}.`,
      })
    }
  }

  const handleAddToList = () => {
    addToShoppingList(product, 1)
    toast({
      title: t ? t("product.add_to_list") : "Added to shopping list",
      description: `${product.name} ${t ? t("product.add_to_list").toLowerCase() : "has been added to your shopping list"}.`,
    })
  }

  // Add at a store the shopper chose (not necessarily the cheapest)
  const handleAddAtStore = (store: string, price: number) => {
    addToShoppingList(product, 1, store)
    toast({
      title: "Added to shopping list",
      description: `${product.name} · ${store} · €${price.toFixed(2)}`,
    })
  }

  // Structured data for product
  const structuredData = {
    "@context": "https://schema.org/",
    "@type": "Product",
    name: product.name,
    image: product.image,
    description: product.description,
    sku: product.barcode,
    gtin13: product.barcode,
    brand: {
      "@type": "Brand",
      name: "Various",
    },
    offers: product.prices.map((price: any) => ({
      "@type": "Offer",
      price: price.price.toFixed(2),
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      seller: {
        "@type": "Organization",
        name: price.store,
      },
      url: price.url,
    })),
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.averageRating,
      reviewCount: product.reviews.length,
    },
    review: product.reviews.map((review: any) => ({
      "@type": "Review",
      reviewRating: {
        "@type": "Rating",
        ratingValue: review.rating,
      },
      author: {
        "@type": "Person",
        name: review.user,
      },
      reviewBody: review.comment,
      datePublished: review.date,
    })),
  }

  return (
    <>
      <Script
        id="product-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <Link href="/search" className="mb-4 inline-flex min-h-10 items-center rounded-full pr-3 text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t ? t("common.back") : "Back"}
        </Link>

        <div className="mb-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12">
          <div className="h-fit rounded-3xl border border-border/70 bg-white p-6 shadow-card md:sticky md:top-24">
            <div className="relative aspect-square">
              <Image
                src={product.image || "/placeholder.svg"}
                alt={product.name}
                fill
                className="object-contain mix-blend-multiply"
                sizes="(max-width: 768px) 100vw, 50vw"
                loading="eager"
                priority
              />
            </div>
            {product.barcode && (
              <div className="mt-4 text-center text-sm text-muted-foreground">Barcode: {product.barcode}</div>
            )}
          </div>

          <div>
            <div className="flex justify-between items-start">
              <h1 className="mb-2 text-2xl font-bold sm:text-4xl">{product.name}</h1>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleToggleFavorite}
                className={isFavorite(product.id) ? "text-red-500" : "text-muted-foreground hover:text-red-500"}
                aria-label={isFavorite(product.id) ? "Remove from favorites" : "Add to favorites"}
              >
                <Heart className="h-6 w-6" fill={isFavorite(product.id) ? "currentColor" : "none"} />
              </Button>
            </div>

            {product.averageRating > 0 && (
              <div className="flex items-center gap-1 mb-2">
                {[...Array(Math.floor(product.averageRating))].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" aria-hidden="true" />
                ))}
                {product.averageRating % 1 !== 0 && (
                  <StarHalf className="h-4 w-4 fill-yellow-400 text-yellow-400" aria-hidden="true" />
                )}
                <span className="text-sm text-muted-foreground ml-1">
                  ({product.reviews?.length || 0} {t ? t("product.reviews") : "reviews"})
                </span>
              </div>
            )}

            <div className="flex items-center gap-2 mb-4">
              <Badge className="rounded-full border-transparent bg-green-100 text-green-800 hover:bg-green-100">{product.category}</Badge>
              <span className="text-sm text-muted-foreground">
                {product.prices.length > 0
                  ? `Available at ${product.prices.length} ${product.prices.length === 1 ? "store" : "stores"}`
                  : "No store prices yet"}
              </span>
            </div>

            <p className="text-muted-foreground mb-6">{product.description}</p>

            {product.prices.length === 0 && (
              <div className="mb-6 rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                No prices yet — stores haven&apos;t added a price for this product.
              </div>
            )}
            {product.prices.length >= 2 && (
            <div className="mb-6 rounded-2xl bg-gradient-to-br from-green-50 to-white p-4 ring-1 ring-green-100">
              <div className="flex items-center gap-2 mb-2">
                <Tag className="h-5 w-5 text-primary" aria-hidden="true" />
                <h3 className="font-medium">{t ? t("product.potential_savings") : "Potential Savings"}</h3>
              </div>
              <p className="text-sm mb-2">
                {t ? t("product.save_up_to") : "Save up to"}{" "}
                <span className="font-bold text-primary">€{priceDifference.toFixed(2)}</span> ({potentialSavings}%){" "}
                by choosing the best price.
              </p>
              <div className="flex justify-between text-sm">
                <span>
                  {t ? t("product.lowest") : "Lowest"}:{" "}
                  <span className="font-bold text-primary">€{lowestPrice.toFixed(2)}</span>
                </span>
                <span>
                  {t ? t("product.highest") : "Highest"}: <span className="font-bold">€{highestPrice.toFixed(2)}</span>
                </span>
              </div>
            </div>
            )}

            {product.prices.length > 0 && (
              <h3 className="mb-3 text-lg font-bold">{t ? t("product.available_at") : "Available at"}</h3>
            )}
            <div className="space-y-3 mb-6">
              {product.prices
                .sort((a: any, b: any) => a.price - b.price)
                .map((price: any, index: number) => {
                  const isLowestPrice = price.price === lowestPrice

                  return (
                    <div
                      key={index}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3 transition-colors sm:p-4 ${
                        isLowestPrice ? "border-green-300 bg-green-50 ring-1 ring-green-200" : "bg-white hover:border-green-200"
                      }`}
                    >
                      <div className="flex flex-col">
                        <div className="flex items-center">
                          <span className={`font-medium mr-2 ${isLowestPrice ? "text-primary" : ""}`}>
                            {price.store}
                          </span>
                        </div>
                        {/* Mobile-friendly best price label - ADDED */}
                        {isLowestPrice && (
                          <span className="mt-0.5 inline-flex w-fit rounded-full bg-green-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                            {t ? t("product.best_price") : "Best Price"}
                          </span>
                        )}
                        {price.updatedAt && (
                          <span className="mt-0.5 text-xs text-muted-foreground">
                            Updated{" "}
                            {new Date(price.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                            {price.source === "open_prices" ? " · Open Prices" : price.source === "partner" ? " · by store" : ""}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-4">
                        {price.originalPrice && (
                          <span className="text-sm text-muted-foreground line-through">
                            €{price.originalPrice.toFixed(2)}
                          </span>
                        )}
                        <span className={`text-xl font-bold tabular-nums tracking-tight ${isLowestPrice ? "text-green-700" : ""}`}>
                          €{price.price.toFixed(2)}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-9"
                          onClick={() => handleAddAtStore(price.store, price.price)}
                          aria-label={`Add to list at ${price.store} for €${price.price.toFixed(2)}`}
                        >
                          <ShoppingCart className="h-4 w-4 sm:mr-1" aria-hidden="true" />
                          <span className="hidden sm:inline">Add</span>
                        </Button>
                        {price.url && (
                          <Button asChild variant="outline" size="sm" className="h-9">
                            <a href={price.url} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="h-4 w-4 mr-2" aria-hidden="true" />
                              {t ? t("common.view") : "View"}
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  )
                })}
            </div>

            <div className="sticky bottom-3 z-10 -mx-1 flex gap-3 rounded-full bg-white/90 p-1 shadow-soft ring-1 ring-border/60 backdrop-blur md:static md:mx-0 md:bg-transparent md:p-0 md:shadow-none md:ring-0">
              <Button size="lg" className="flex-1" onClick={handleAddToList}>
                <ShoppingCart className="mr-2 h-4 w-4" aria-hidden="true" />
                {t ? t("product.add_to_list") : "Add to List"}
              </Button>
              <Button size="lg" variant="outline" className="flex-1">
                <Share2 className="mr-2 h-4 w-4" aria-hidden="true" />
                {t ? t("common.share") : "Share"}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile-friendly tabs with horizontal scrolling and swipe functionality */}
        {isMobile ? (
          <div className="mb-8">
            <Tabs defaultValue={activeTab} onValueChange={setActiveTab}>
              <div className="relative">
                <div
                  ref={tabsRef}
                  className="flex overflow-x-auto scrollbar-hide py-2 mb-2"
                  style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                  onTouchStart={handleTouchStart}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleTouchEnd}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute left-0 top-1/2 transform -translate-y-1/2 z-10 bg-white/80"
                    onClick={() => scrollTabs("left")}
                    aria-label="Scroll tabs left"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </Button>

                  <TabsList className="flex space-x-2 px-8 w-full overflow-x-auto scrollbar-hide">
                    <TabsTrigger value="details">{t ? t("product.details") : "Details"}</TabsTrigger>
                    <TabsTrigger value="nutrition">{t ? t("product.nutrition") : "Nutrition"}</TabsTrigger>
                    <TabsTrigger value="price-history">{t ? t("product.price_history") : "Price History"}</TabsTrigger>
                    <TabsTrigger value="yuka">
                      <Leaf className="h-4 w-4 mr-2 text-primary" aria-hidden="true" />
                      Nutri-Score
                    </TabsTrigger>
                    <TabsTrigger value="reviews">
                      <MessageCircle className="h-4 w-4 mr-2" aria-hidden="true" />
                      {t ? t("product.reviews") : "Reviews"}
                    </TabsTrigger>
                  </TabsList>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-1/2 transform -translate-y-1/2 z-10 bg-white/80"
                    onClick={() => scrollTabs("right")}
                    aria-label="Scroll tabs right"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>

              <div className="rounded-2xl border bg-white p-4 shadow-card">
                <TabsContent value="details">
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-medium mb-2">{t ? t("product.ingredients") : "Ingredients"}</h3>
                      <p>{product.ingredients}</p>
                    </div>
                    <div>
                      <h3 className="font-medium mb-2">{t ? t("product.allergens") : "Allergens"}</h3>
                      <p>{product.allergens}</p>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="nutrition">
                  <ProductNutrition nutritionInfo={product.nutritionInfo} />
                </TabsContent>

                <TabsContent value="price-history">
                  <PriceHistoryChart productId={product.id} />
                </TabsContent>

                <TabsContent value="yuka">
                <NutriScorePanel grade={product.nutriscore} barcode={product.barcode} />
              </TabsContent>

                <TabsContent value="reviews">
                  <ProductReviews productId={product.id} initialReviews={product.reviews} />
                </TabsContent>
              </div>
            </Tabs>
          </div>
        ) : (
          // Desktop tabs - keep as is
          <Tabs defaultValue="details" className="mb-8">
            <TabsList>
              <TabsTrigger value="details">{t ? t("product.details") : "Details"}</TabsTrigger>
              <TabsTrigger value="nutrition">{t ? t("product.nutrition") : "Nutrition"}</TabsTrigger>
              <TabsTrigger value="price-history">{t ? t("product.price_history") : "Price History"}</TabsTrigger>
              <TabsTrigger value="yuka">
                <Leaf className="h-4 w-4 mr-2 text-primary" aria-hidden="true" />
                Nutri-Score
              </TabsTrigger>
              <TabsTrigger value="reviews">
                <MessageCircle className="h-4 w-4 mr-2" aria-hidden="true" />
                {t ? t("product.reviews") : "Reviews"}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="details" className="mt-3 rounded-2xl border bg-white p-5 shadow-card">
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium mb-2">{t ? t("product.ingredients") : "Ingredients"}</h3>
                  <p>{product.ingredients}</p>
                </div>
                <div>
                  <h3 className="font-medium mb-2">{t ? t("product.allergens") : "Allergens"}</h3>
                  <p>{product.allergens}</p>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="nutrition" className="mt-3 rounded-2xl border bg-white p-5 shadow-card">
              <ProductNutrition nutritionInfo={product.nutritionInfo} />
            </TabsContent>
            <TabsContent value="price-history" className="mt-3 rounded-2xl border bg-white p-5 shadow-card">
              <PriceHistoryChart productId={product.id} />
            </TabsContent>
            <TabsContent value="yuka" className="mt-3 rounded-2xl border bg-white p-5 shadow-card">
                <NutriScorePanel grade={product.nutriscore} barcode={product.barcode} />
              </TabsContent>
            <TabsContent value="reviews" className="mt-3 rounded-2xl border bg-white p-5 shadow-card">
              <ProductReviews productId={product.id} initialReviews={product.reviews} />
            </TabsContent>
          </Tabs>
        )}

        <div className="mb-8">
          <h2 className="mb-5 text-2xl font-bold sm:text-3xl">{t ? t("product.similar_products") : "Similar Products"}</h2>
          <SimilarProducts currentProductId={product.id} category={product.category} />
        </div>

        <div className="mb-8">
          <RecipeSuggestions productName={product.name} productId={product.id} />
        </div>
      </div>
    </>
  )
}
