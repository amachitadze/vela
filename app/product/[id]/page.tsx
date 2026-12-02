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
      <div className="container mx-auto px-4 py-8">
        <Link href="/search" className="mb-4 inline-flex min-h-10 items-center rounded-md text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t ? t("common.back") : "Back"}
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div className="bg-white p-6 rounded-lg border">
            <div className="relative aspect-square">
              <Image
                src={product.image || "/placeholder.svg"}
                alt={product.name}
                fill
                className="object-contain"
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
              <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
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
              <Badge className="bg-green-100 text-green-700 hover:bg-green-200">{product.category}</Badge>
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
            <div className="bg-green-50 p-4 rounded-lg mb-6">
              <div className="flex items-center gap-2 mb-2">
                <Tag className="h-5 w-5 text-primary" aria-hidden="true" />
                <h3 className="font-medium">{t ? t("product.potential_savings") : "Potential Savings"}</h3>
              </div>
              <p className="text-sm mb-2">
                {t ? t("product.save_up_to") : "Save up to"}{" "}
                <span className="font-bold text-primary">€{priceDifference.toFixed(2)}</span> ({potentialSavings}%){" "}
                {t ? t("product.by_choosing_best_price") : "by choosing the best price"}.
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
              <h3 className="font-medium mb-4">{t ? t("product.available_at") : "Available at"}:</h3>
            )}
            <div className="space-y-3 mb-6">
              {product.prices
                .sort((a: any, b: any) => a.price - b.price)
                .map((price: any, index: number) => {
                  const isLowestPrice = price.price === lowestPrice

                  return (
                    <div key={index} className="flex justify-between items-center p-3 border rounded-lg">
                      <div className="flex flex-col">
                        <div className="flex items-center">
                          <span className={`font-medium mr-2 ${isLowestPrice ? "text-primary" : ""}`}>
                            {price.store}
                          </span>
                        </div>
                        {/* Mobile-friendly best price label - ADDED */}
                        {isLowestPrice && (
                          <span className="text-xs text-primary mt-0.5">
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
                        <span className={`font-bold ${isLowestPrice ? "text-primary" : ""}`}>
                          €{price.price.toFixed(2)}
                        </span>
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

            <div className="flex gap-4">
              <Button className="flex-1 bg-primary hover:bg-primary-dark" onClick={handleAddToList}>
                <ShoppingCart className="mr-2 h-4 w-4" aria-hidden="true" />
                {t ? t("product.add_to_list") : "Add to List"}
              </Button>
              <Button variant="outline" className="flex-1">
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
                      Yuka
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

              <div className="border rounded-lg p-4">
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
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium mb-1">Yuka Health Score</h3>
                        <p className="text-sm text-muted-foreground">
                          Nutritional quality and health impact assessment
                        </p>
                      </div>
                      <div className="flex items-center">
                        <div
                          className={`h-16 w-16 rounded-full flex items-center justify-center text-white font-bold text-xl
                    ${
                      product.yukaScore >= 80
                        ? "bg-green-500"
                        : product.yukaScore >= 60
                          ? "bg-yellow-500"
                          : product.yukaScore >= 40
                            ? "bg-orange-500"
                            : "bg-red-500"
                    }`}
                          aria-label={`Health score: ${product.yukaScore} out of 100`}
                        >
                          {product.yukaScore}
                        </div>
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <h3 className="font-medium mb-3">What is Yuka?</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Yuka is an independent app that evaluates the impact of products on health. It analyzes
                        nutritional quality, presence of additives, and organic dimension.
                      </p>
                      <Link
                        href={`https://yuka.io/en/scan/${product.barcode}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block"
                      >
                        <Button variant="outline" className="flex items-center">
                          <Leaf className="mr-2 h-4 w-4 text-primary" aria-hidden="true" />
                          View Full Details on Yuka
                          <ExternalLink className="ml-2 h-3 w-3" aria-hidden="true" />
                        </Button>
                      </Link>
                    </div>
                  </div>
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
                Yuka Rating
              </TabsTrigger>
              <TabsTrigger value="reviews">
                <MessageCircle className="h-4 w-4 mr-2" aria-hidden="true" />
                {t ? t("product.reviews") : "Reviews"}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="details" className="p-4 border rounded-lg mt-2">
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
            <TabsContent value="nutrition" className="p-4 border rounded-lg mt-2">
              <ProductNutrition nutritionInfo={product.nutritionInfo} />
            </TabsContent>
            <TabsContent value="price-history" className="p-4 border rounded-lg mt-2">
              <PriceHistoryChart productId={product.id} />
            </TabsContent>
            <TabsContent value="yuka" className="p-4 border rounded-lg mt-2">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium mb-1">Yuka Health Score</h3>
                    <p className="text-sm text-muted-foreground">Nutritional quality and health impact assessment</p>
                  </div>
                  <div className="flex items-center">
                    <div
                      className={`h-16 w-16 rounded-full flex items-center justify-center text-white font-bold text-xl
                ${
                  product.yukaScore >= 80
                    ? "bg-green-500"
                    : product.yukaScore >= 60
                      ? "bg-yellow-500"
                      : product.yukaScore >= 40
                        ? "bg-orange-500"
                        : "bg-red-500"
                }`}
                      aria-label={`Health score: ${product.yukaScore} out of 100`}
                    >
                      {product.yukaScore}
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-medium mb-3">What is Yuka?</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Yuka is an independent app that evaluates the impact of products on health. It analyzes nutritional
                    quality, presence of additives, and organic dimension.
                  </p>
                  <Link
                    href={`https://yuka.io/en/scan/${product.barcode}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block"
                  >
                    <Button variant="outline" className="flex items-center">
                      <Leaf className="mr-2 h-4 w-4 text-primary" aria-hidden="true" />
                      View Full Details on Yuka
                      <ExternalLink className="ml-2 h-3 w-3" aria-hidden="true" />
                    </Button>
                  </Link>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="reviews" className="p-4 border rounded-lg mt-2">
              <ProductReviews productId={product.id} initialReviews={product.reviews} />
            </TabsContent>
          </Tabs>
        )}

        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">{t ? t("product.similar_products") : "Similar Products"}</h2>
          <SimilarProducts currentProductId={product.id} category={product.category} />
        </div>

        <div className="mb-8">
          <RecipeSuggestions productName={product.name} productId={product.id} />
        </div>
      </div>
    </>
  )
}
