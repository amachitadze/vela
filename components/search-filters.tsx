"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Filter } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter } from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const supermarkets = [
  { id: "mercadona", name: "Mercadona" },
  { id: "lidl", name: "Lidl" },
  { id: "carrefour", name: "Carrefour" },
  { id: "dia", name: "Dia" },
  { id: "alcampo", name: "Alcampo" },
  { id: "eroski", name: "Eroski" },
]

const categories = [
  { id: "fruits", name: "Fruits" },
  { id: "vegetables", name: "Vegetables" },
  { id: "meat", name: "Meat" },
  { id: "fish", name: "Fish" },
  { id: "dairy", name: "Dairy" },
  { id: "bakery", name: "Bakery" },
  { id: "drinks", name: "Drinks" },
]

const brands = [
  { id: "nestle", name: "Nestlé" },
  { id: "danone", name: "Danone" },
  { id: "cocacola", name: "Coca-Cola" },
  { id: "pepsico", name: "PepsiCo" },
  { id: "unilever", name: "Unilever" },
  { id: "kelloggs", name: "Kellogg's" },
]

export default function SearchFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()
  // Start from whatever filters are already in the URL
  const [priceRange, setPriceRange] = useState(() => [
    Number(searchParams.get("minPrice") ?? 0),
    Number(searchParams.get("maxPrice") ?? 100),
  ])
  const [selectedSupermarkets, setSelectedSupermarkets] = useState<string[]>(() => searchParams.getAll("supermarket"))
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() => searchParams.getAll("category"))
  const [selectedBrands, setSelectedBrands] = useState<string[]>(() => searchParams.getAll("brand"))
  const [inStockOnly, setInStockOnly] = useState(() => searchParams.get("inStock") === "true")
  const [sortBy, setSortBy] = useState(() => searchParams.get("sort") ?? "relevance")
  const [isOpen, setIsOpen] = useState(false)

  const sortOptions = [
    { value: "relevance", label: "Relevance" },
    { value: "price-asc", label: "Price: Low to High" },
    { value: "price-desc", label: "Price: High to Low" },
    { value: "popularity", label: "Popularity" },
  ]

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString())

    // Update supermarkets
    params.delete("supermarket")
    selectedSupermarkets.forEach((sm) => {
      params.append("supermarket", sm)
    })

    // Update categories
    params.delete("category")
    selectedCategories.forEach((cat) => {
      params.append("category", cat)
    })

    // Update brands
    params.delete("brand")
    selectedBrands.forEach((brand) => {
      params.append("brand", brand)
    })

    // Update in-stock filter
    if (inStockOnly) {
      params.set("inStock", "true")
    } else {
      params.delete("inStock")
    }

    // Update price range
    params.set("minPrice", priceRange[0].toString())
    params.set("maxPrice", priceRange[1].toString())

    // Update sort option
    params.set("sort", sortBy)

    router.push(`/search?${params.toString()}`)
    setIsOpen(false)
  }

  const toggleSupermarket = (id: string) => {
    setSelectedSupermarkets((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const toggleCategory = (id: string) => {
    setSelectedCategories((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const toggleBrand = (id: string) => {
    setSelectedBrands((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  return (
    <>
      {/* Mobile Filters */}
      <div className="md:hidden mb-4">
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" className="w-full">
              <Filter className="mr-2 h-4 w-4" />
              Filters &amp; sort
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="flex w-[300px] flex-col overflow-y-auto sm:w-[400px]">
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
            </SheetHeader>
            <div className="py-4 space-y-6">
              <div>
                <h3 className="font-medium mb-2">Sort By</h3>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    {sortOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <h3 className="font-medium mb-2">Price Range</h3>
                <div className="px-2">
                  <Slider
                    defaultValue={[0, 100]}
                    max={100}
                    step={1}
                    value={priceRange}
                    onValueChange={setPriceRange}
                    className="my-6"
                  />
                  <div className="flex items-center justify-between">
                    <span>€{priceRange[0]}</span>
                    <span>€{priceRange[1]}</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-2">Supermarkets</h3>
                <div className="space-y-2">
                  {supermarkets.map((supermarket) => (
                    <div key={supermarket.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`mobile-${supermarket.id}`}
                        checked={selectedSupermarkets.includes(supermarket.id)}
                        onCheckedChange={() => toggleSupermarket(supermarket.id)}
                      />
                      <label
                        htmlFor={`mobile-${supermarket.id}`}
                        className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {supermarket.name}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-2">Categories</h3>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <div key={category.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`mobile-${category.id}`}
                        checked={selectedCategories.includes(category.id)}
                        onCheckedChange={() => toggleCategory(category.id)}
                      />
                      <label
                        htmlFor={`mobile-${category.id}`}
                        className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {category.name}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-2">Brands</h3>
                <div className="space-y-2">
                  {brands.map((brand) => (
                    <div key={brand.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`mobile-brand-${brand.id}`}
                        checked={selectedBrands.includes(brand.id)}
                        onCheckedChange={() => toggleBrand(brand.id)}
                      />
                      <label
                        htmlFor={`mobile-brand-${brand.id}`}
                        className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {brand.name}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-2">Availability</h3>
                <div className="flex items-center space-x-2">
                  <Switch id="mobile-in-stock" checked={inStockOnly} onCheckedChange={setInStockOnly} />
                  <label
                    htmlFor="mobile-in-stock"
                    className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    In Stock Only
                  </label>
                </div>
              </div>
            </div>
            <SheetFooter className="sticky bottom-0 mt-auto border-t bg-background pt-4">
              <Button onClick={applyFilters} className="w-full">
                Apply Filters
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Filters */}
      <div className="hidden space-y-4 rounded-2xl border border-border/70 bg-white p-4 shadow-card md:block">
        <div>
          <h3 className="mb-2 text-lg font-bold">Filters</h3>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="sort">
              <AccordionTrigger>Sort By</AccordionTrigger>
              <AccordionContent>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    {sortOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="price">
              <AccordionTrigger>Price Range</AccordionTrigger>
              <AccordionContent>
                <div className="px-2">
                  <Slider
                    defaultValue={[0, 100]}
                    max={100}
                    step={1}
                    value={priceRange}
                    onValueChange={setPriceRange}
                    className="my-6"
                  />
                  <div className="flex items-center justify-between">
                    <span>€{priceRange[0]}</span>
                    <span>€{priceRange[1]}</span>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="supermarkets">
              <AccordionTrigger>Supermarkets</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-2">
                  {supermarkets.map((supermarket) => (
                    <div key={supermarket.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={supermarket.id}
                        checked={selectedSupermarkets.includes(supermarket.id)}
                        onCheckedChange={() => toggleSupermarket(supermarket.id)}
                      />
                      <label
                        htmlFor={supermarket.id}
                        className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {supermarket.name}
                      </label>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="categories">
              <AccordionTrigger>Categories</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <div key={category.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={category.id}
                        checked={selectedCategories.includes(category.id)}
                        onCheckedChange={() => toggleCategory(category.id)}
                      />
                      <label
                        htmlFor={category.id}
                        className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {category.name}
                      </label>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="brands">
              <AccordionTrigger>Brands</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-2">
                  {brands.map((brand) => (
                    <div key={brand.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`brand-${brand.id}`}
                        checked={selectedBrands.includes(brand.id)}
                        onCheckedChange={() => toggleBrand(brand.id)}
                      />
                      <label
                        htmlFor={`brand-${brand.id}`}
                        className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {brand.name}
                      </label>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="availability">
              <AccordionTrigger>Availability</AccordionTrigger>
              <AccordionContent>
                <div className="flex items-center space-x-2">
                  <Switch id="in-stock" checked={inStockOnly} onCheckedChange={setInStockOnly} />
                  <label
                    htmlFor="in-stock"
                    className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    In Stock Only
                  </label>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        <Button onClick={applyFilters} className="w-full">
          Apply Filters
        </Button>
      </div>
    </>
  )
}
