"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Search, Scan, ArrowRight, Clock, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { BarcodeScanner } from "@/components/barcode-scanner"
import { useAppStore } from "@/lib/store"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface SearchBarProps {
  initialQuery?: string
  showBarcodeScanner?: boolean
}

interface Suggestion {
  id: string
  name: string
  category: string
}

interface TrendingSearch {
  term: string
  count: number
  trending: boolean // indicates if the search term is rapidly gaining popularity
}

interface SeasonalRecommendation {
  term: string
  category: string
  icon?: string
  season?: string
  holiday?: string
}

// Mock trending searches data - in a real app, this would come from an API
const mockTrendingSearches: TrendingSearch[] = [
  { term: "organic avocados", count: 1245, trending: true },
  { term: "gluten free pasta", count: 987, trending: true },
  { term: "plant based milk", count: 876, trending: false },
  { term: "local honey", count: 754, trending: false },
  { term: "fair trade coffee", count: 632, trending: true },
]

// Helper function to determine current season
const getCurrentSeason = (): string => {
  const now = new Date()
  const month = now.getMonth()

  // For demo purposes, we'll use the current month to determine season
  // In a real app, you might want to use more sophisticated logic or an API
  if (month >= 2 && month <= 4) return "spring"
  if (month >= 5 && month <= 7) return "summer"
  if (month >= 8 && month <= 10) return "fall"
  return "winter"
}

// Helper function to get upcoming holidays
const getUpcomingHolidays = (): string[] => {
  const now = new Date()
  const month = now.getMonth()
  const day = now.getDate()

  // This is a simplified version - in a real app, you'd use a more comprehensive calendar
  // or an API to get actual upcoming holidays
  if (month === 0) return ["Valentine's Day"] // January
  if (month === 1) return ["St. Patrick's Day"] // February
  if (month === 2) return ["Easter"] // March
  if (month === 3) return ["Mother's Day"] // April
  if (month === 4) return ["Father's Day"] // May
  if (month === 5) return ["Independence Day"] // June
  if (month === 6) return ["Back to School"] // July
  if (month === 7) return ["Labor Day"] // August
  if (month === 8) return ["Halloween"] // September
  if (month === 9) return ["Thanksgiving"] // October
  if (month === 10) return ["Christmas", "Hanukkah"] // November
  return ["New Year's Eve", "New Year's Day"] // December
}

// Mock seasonal recommendations
const getSeasonalRecommendations = (): SeasonalRecommendation[] => {
  const season = getCurrentSeason()
  const holidays = getUpcomingHolidays()

  const seasonalItems: Record<string, SeasonalRecommendation[]> = {
    spring: [
      { term: "garden tools", category: "Garden", season: "spring", icon: "🌱" },
      { term: "allergy medicine", category: "Health", season: "spring", icon: "🤧" },
      { term: "rain boots", category: "Footwear", season: "spring", icon: "☔" },
      { term: "spring cleaning supplies", category: "Household", season: "spring", icon: "🧹" },
      { term: "fresh asparagus", category: "Produce", season: "spring", icon: "🥬" },
    ],
    summer: [
      { term: "sunscreen", category: "Health", season: "summer", icon: "☀️" },
      { term: "beach towels", category: "Outdoor", season: "summer", icon: "🏖️" },
      { term: "watermelon", category: "Produce", season: "summer", icon: "🍉" },
      { term: "grilling supplies", category: "Outdoor", season: "summer", icon: "🍖" },
      { term: "ice cream", category: "Frozen", season: "summer", icon: "🍦" },
    ],
    fall: [
      { term: "pumpkin spice", category: "Seasonal", season: "fall", icon: "🎃" },
      { term: "apple cider", category: "Beverages", season: "fall", icon: "🍎" },
      { term: "warm blankets", category: "Home", season: "fall", icon: "🧣" },
      { term: "leaf blower", category: "Garden", season: "fall", icon: "🍂" },
      { term: "canned soup", category: "Pantry", season: "fall", icon: "🥫" },
    ],
    winter: [
      { term: "hot chocolate", category: "Beverages", season: "winter", icon: "☕" },
      { term: "snow shovel", category: "Outdoor", season: "winter", icon: "❄️" },
      { term: "vitamin D supplements", category: "Health", season: "winter", icon: "💊" },
      { term: "space heater", category: "Home", season: "winter", icon: "🔥" },
      { term: "citrus fruits", category: "Produce", season: "winter", icon: "🍊" },
    ],
  }

  const holidayItems: Record<string, SeasonalRecommendation[]> = {
    "Valentine's Day": [
      { term: "chocolate boxes", category: "Gifts", holiday: "Valentine's Day", icon: "🍫" },
      { term: "roses", category: "Flowers", holiday: "Valentine's Day", icon: "🌹" },
      { term: "greeting cards", category: "Stationery", holiday: "Valentine's Day", icon: "💌" },
    ],
    "St. Patrick's Day": [
      { term: "green food coloring", category: "Baking", holiday: "St. Patrick's Day", icon: "☘️" },
      { term: "corned beef", category: "Meat", holiday: "St. Patrick's Day", icon: "🥩" },
    ],
    Easter: [
      { term: "easter eggs", category: "Seasonal", holiday: "Easter", icon: "🥚" },
      { term: "chocolate bunnies", category: "Candy", holiday: "Easter", icon: "🐰" },
      { term: "easter basket", category: "Gifts", holiday: "Easter", icon: "🧺" },
    ],
    "Mother's Day": [
      { term: "flower bouquet", category: "Gifts", holiday: "Mother's Day", icon: "💐" },
      { term: "spa gift set", category: "Beauty", holiday: "Mother's Day", icon: "🧖‍♀️" },
    ],
    "Father's Day": [
      { term: "grilling tools", category: "Outdoor", holiday: "Father's Day", icon: "🔧" },
      { term: "men's grooming kit", category: "Personal Care", holiday: "Father's Day", icon: "🪒" },
    ],
    "Independence Day": [
      { term: "american flag", category: "Seasonal", holiday: "Independence Day", icon: "🇺🇸" },
      { term: "fireworks", category: "Seasonal", holiday: "Independence Day", icon: "🎆" },
      { term: "bbq supplies", category: "Outdoor", holiday: "Independence Day", icon: "🍔" },
    ],
    "Back to School": [
      { term: "backpacks", category: "School Supplies", holiday: "Back to School", icon: "🎒" },
      { term: "notebooks", category: "School Supplies", holiday: "Back to School", icon: "📓" },
      { term: "lunch boxes", category: "School Supplies", holiday: "Back to School", icon: "🍱" },
    ],
    "Labor Day": [
      { term: "picnic supplies", category: "Outdoor", holiday: "Labor Day", icon: "🧺" },
      { term: "white clothing sale", category: "Apparel", holiday: "Labor Day", icon: "👚" },
    ],
    Halloween: [
      { term: "halloween costumes", category: "Seasonal", holiday: "Halloween", icon: "👻" },
      { term: "candy", category: "Sweets", holiday: "Halloween", icon: "🍬" },
      { term: "pumpkin carving kit", category: "Seasonal", holiday: "Halloween", icon: "🎃" },
    ],
    Thanksgiving: [
      { term: "turkey", category: "Meat", holiday: "Thanksgiving", icon: "🦃" },
      { term: "cranberry sauce", category: "Pantry", holiday: "Thanksgiving", icon: "🥫" },
      { term: "pie crust", category: "Baking", holiday: "Thanksgiving", icon: "🥧" },
    ],
    Christmas: [
      { term: "christmas tree", category: "Seasonal", holiday: "Christmas", icon: "🎄" },
      { term: "gift wrap", category: "Seasonal", holiday: "Christmas", icon: "🎁" },
      { term: "christmas lights", category: "Seasonal", holiday: "Christmas", icon: "✨" },
    ],
    Hanukkah: [
      { term: "menorah", category: "Seasonal", holiday: "Hanukkah", icon: "🕎" },
      { term: "dreidel", category: "Seasonal", holiday: "Hanukkah", icon: "🔯" },
    ],
    "New Year's Eve": [
      { term: "champagne", category: "Beverages", holiday: "New Year's Eve", icon: "🍾" },
      { term: "party hats", category: "Party Supplies", holiday: "New Year's Eve", icon: "🎉" },
    ],
    "New Year's Day": [
      { term: "black-eyed peas", category: "Produce", holiday: "New Year's Day", icon: "🥘" },
      { term: "fitness equipment", category: "Sports", holiday: "New Year's Day", icon: "🏋️" },
    ],
  }

  // Combine seasonal and holiday recommendations
  let recommendations: SeasonalRecommendation[] = [...seasonalItems[season]]

  // Add holiday recommendations for upcoming holidays
  holidays.forEach((holiday) => {
    if (holidayItems[holiday]) {
      recommendations = [...recommendations, ...holidayItems[holiday]]
    }
  })

  // Return a subset of recommendations (to avoid overwhelming the user)
  return recommendations.slice(0, 10)
}

export default function SearchBar({ initialQuery = "", showBarcodeScanner = true }: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery)
  const [isBarcodeScannerOpen, setIsBarcodeScannerOpen] = useState(false)
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [showRecentSearches, setShowRecentSearches] = useState(false)
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1)
  const suggestionsRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  // Get search history from the store
  const { searchHistory, addToSearchHistory, clearSearchHistory } = useAppStore()

  const [trendingSearches, setTrendingSearches] = useState<TrendingSearch[]>([])
  const [seasonalRecommendations, setSeasonalRecommendations] = useState<SeasonalRecommendation[]>([])
  const [showSearchDropdown, setShowSearchDropdown] = useState(false)
  const [activeTab, setActiveTab] = useState("recent")

  useEffect(() => {
    setQuery(initialQuery)
  }, [initialQuery])

  useEffect(() => {
    // Fetch suggestions when query changes
    const fetchSuggestions = async () => {
      if (query.length === 0) {
        setSuggestions([])
        setShowSuggestions(false)
        return
      }

      // Mock API call - in a real app, this would be a fetch to your API
      // Simulating a fast response with mock data
      const mockSuggestions: Suggestion[] = [
        { id: "1", name: `${query} Olive Oil`, category: "Oils" },
        { id: "2", name: `${query} Avocados`, category: "Fruits" },
        { id: "3", name: `${query} Bread`, category: "Bakery" },
        { id: "4", name: `${query} Milk`, category: "Dairy" },
        { id: "5", name: `${query} Cheese`, category: "Dairy" },
      ]
        .filter(
          (item) =>
            item.name.toLowerCase().includes(query.toLowerCase()) ||
            item.category.toLowerCase().includes(query.toLowerCase()),
        )
        .slice(0, 5)

      setSuggestions(mockSuggestions)
      setShowSuggestions(true)
      setShowSearchDropdown(false)
    }

    if (query.length > 0) {
      fetchSuggestions()
    }
  }, [query])

  // Fetch trending searches and seasonal recommendations on component mount
  useEffect(() => {
    const fetchData = async () => {
      // In a real app, these would be API calls
      setTrendingSearches(mockTrendingSearches)
      setSeasonalRecommendations(getSeasonalRecommendations())
    }

    fetchData()
  }, [])

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowSuggestions(false)
        setShowSearchDropdown(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      addToSearchHistory(query.trim())
      router.push(`/search?q=${encodeURIComponent(query.trim())}`)
      setShowSuggestions(false)
      setShowSearchDropdown(false)
    }
  }

  const handleBarcodeDetected = (barcode: string) => {
    setIsBarcodeScannerOpen(false)
    router.push(`/search?barcode=${encodeURIComponent(barcode)}`)
  }

  const handleSuggestionClick = (suggestion: Suggestion) => {
    addToSearchHistory(suggestion.name)
    router.push(`/product/${suggestion.id}`)
    setShowSuggestions(false)
    setShowSearchDropdown(false)
    setQuery(suggestion.name)
  }

  const handleSearchTermClick = (searchTerm: string) => {
    setQuery(searchTerm)
    addToSearchHistory(searchTerm)
    router.push(`/search?q=${encodeURIComponent(searchTerm)}`)
    setShowSearchDropdown(false)
  }

  const handleRemoveRecentSearch = (e: React.MouseEvent, searchTerm: string) => {
    e.stopPropagation()
    // Filter out the search term from history
    const updatedHistory = searchHistory.filter((term) => term !== searchTerm)
    // Update the store with the new history
    useAppStore.setState({ searchHistory: updatedHistory })
  }

  const handleInputFocus = () => {
    if (query.length === 0) {
      setShowSearchDropdown(true)
      setShowSuggestions(false)

      // Set the active tab based on available data
      if (searchHistory.length > 0) {
        setActiveTab("recent")
      } else if (trendingSearches.length > 0) {
        setActiveTab("trending")
      } else {
        setActiveTab("seasonal")
      }
    } else if (query.length > 0 && suggestions.length > 0) {
      setShowSuggestions(true)
      setShowSearchDropdown(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Handle keyboard navigation for suggestions
    if (showSuggestions && suggestions.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault()
        setSelectedSuggestionIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : prev))
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setSelectedSuggestionIndex((prev) => (prev > 0 ? prev - 1 : 0))
      } else if (e.key === "Enter" && selectedSuggestionIndex >= 0) {
        e.preventDefault()
        handleSuggestionClick(suggestions[selectedSuggestionIndex])
      } else if (e.key === "Escape") {
        setShowSuggestions(false)
        setShowSearchDropdown(false)
      }
    } else if (showSearchDropdown) {
      if (e.key === "Escape") {
        setShowSearchDropdown(false)
      }
    }
  }

  // Get the current season and upcoming holiday for display
  const currentSeason = getCurrentSeason()
  const upcomingHolidays = getUpcomingHolidays()

  return (
    <div className="w-full relative">
      <form onSubmit={handleSearch} className="w-full">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search products, brands, or categories..."
            aria-label="Search products"
            className="h-12 rounded-xl bg-white pl-11 pr-24 shadow-card md:text-base"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={handleInputFocus}
            onKeyDown={handleKeyDown}
            aria-expanded={showSuggestions || showSearchDropdown}
            aria-autocomplete="list"
            aria-controls={showSuggestions ? "search-suggestions" : showSearchDropdown ? "search-dropdown" : undefined}
            aria-activedescendant={
              showSuggestions && selectedSuggestionIndex >= 0 ? `suggestion-${selectedSuggestionIndex}` : undefined
            }
          />
          {showBarcodeScanner && (
            <button
              type="button"
              className="absolute right-14 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-full p-2"
              onClick={() => setIsBarcodeScannerOpen(true)}
              aria-label="Scan barcode"
            >
              <Scan className="h-4 w-4" />
            </button>
          )}
          <Button
            type="submit"
            size="sm"
            aria-label="Search"
            className="absolute right-1.5 top-1/2 h-9 -translate-y-1/2 rounded-lg px-3.5"
          >
            <Search className="h-4 w-4" />
          </Button>
        </div>
      </form>

      {/* Combined search dropdown with tabs */}
      {showSearchDropdown && (
        <div
          ref={suggestionsRef}
          id="search-dropdown"
          className="absolute z-10 mt-1 w-full bg-white rounded-md shadow-lg border border-gray-200 max-h-80 overflow-auto"
        >
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="w-full grid grid-cols-3">
              <TabsTrigger value="recent" disabled={searchHistory.length === 0}>
                Recent
              </TabsTrigger>
              <TabsTrigger value="trending">Popular</TabsTrigger>
              <TabsTrigger value="seasonal">Seasonal</TabsTrigger>
            </TabsList>

            {/* Recent searches tab */}
            <TabsContent value="recent" className="p-0">
              {searchHistory.length > 0 ? (
                <div>
                  <div className="flex justify-between items-center px-4 py-2 border-b">
                    <h3 className="font-medium text-sm text-gray-500">Recent Searches</h3>
                    <Button variant="ghost" size="sm" onClick={() => clearSearchHistory()} className="h-7 text-xs">
                      Clear All
                    </Button>
                  </div>
                  {searchHistory.map((search, index) => (
                    <div
                      key={`recent-${index}`}
                      className="px-4 py-2 cursor-pointer flex justify-between items-center hover:bg-gray-50"
                      onClick={() => handleSearchTermClick(search)}
                      role="option"
                    >
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 text-gray-400 mr-2" />
                        <span>{search}</span>
                      </div>
                      <button
                        onClick={(e) => handleRemoveRecentSearch(e, search)}
                        className="text-gray-400 hover:text-gray-600"
                        aria-label={`Remove ${search} from search history`}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-center text-gray-500">No recent searches</div>
              )}
            </TabsContent>

            {/* Trending searches tab */}
            <TabsContent value="trending" className="p-0">
              <div className="flex justify-between items-center px-4 py-2 border-b">
                <h3 className="font-medium text-sm text-gray-500">Popular Searches</h3>
              </div>
              {trendingSearches.map((search, index) => (
                <div
                  key={`trending-${index}`}
                  className="px-4 py-2 cursor-pointer flex justify-between items-center hover:bg-gray-50"
                  onClick={() => handleSearchTermClick(search.term)}
                  role="option"
                >
                  <div className="flex items-center">
                    <div className="flex items-center">
                      {search.trending ? (
                        <div className="flex items-center text-orange-500 mr-2">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="mr-1"
                          >
                            <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
                            <polyline points="17 6 23 6 23 12"></polyline>
                          </svg>
                          <span className="text-xs font-medium">Trending</span>
                        </div>
                      ) : (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-gray-400 mr-2"
                        >
                          <circle cx="12" cy="12" r="10"></circle>
                          <polyline points="12 6 12 12 16 14"></polyline>
                        </svg>
                      )}
                    </div>
                    <span>{search.term}</span>
                  </div>
                  <span className="text-xs text-gray-400">{search.count.toLocaleString()} searches</span>
                </div>
              ))}
            </TabsContent>

            {/* Seasonal recommendations tab */}
            <TabsContent value="seasonal" className="p-0">
              <div className="flex justify-between items-center px-4 py-2 border-b">
                <h3 className="font-medium text-sm text-gray-500">
                  {currentSeason.charAt(0).toUpperCase() + currentSeason.slice(1)} & {upcomingHolidays[0]}{" "}
                  Recommendations
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-1 p-2">
                {seasonalRecommendations.map((rec, index) => (
                  <div
                    key={`seasonal-${index}`}
                    className="p-2 cursor-pointer rounded-md hover:bg-gray-50 border border-gray-100"
                    onClick={() => handleSearchTermClick(rec.term)}
                    role="option"
                  >
                    <div className="flex items-center">
                      <span className="text-lg mr-2">{rec.icon}</span>
                      <div>
                        <div className="font-medium text-sm">{rec.term}</div>
                        <div className="text-xs text-gray-500 flex items-center">
                          <span>{rec.category}</span>
                          {rec.holiday && (
                            <span className="ml-2 px-1.5 py-0.5 bg-purple-100 text-purple-800 rounded-full text-xs">
                              {rec.holiday}
                            </span>
                          )}
                          {rec.season && !rec.holiday && (
                            <span className="ml-2 px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded-full text-xs">
                              {rec.season}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      )}

      {/* Suggestions dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div
          ref={suggestionsRef}
          id="search-suggestions"
          className="absolute z-10 mt-1 w-full bg-white rounded-md shadow-lg border border-gray-200 max-h-60 overflow-auto"
          role="listbox"
        >
          {suggestions.map((suggestion, index) => (
            <div
              key={suggestion.id}
              id={`suggestion-${index}`}
              className={`px-4 py-2 cursor-pointer flex justify-between items-center ${
                index === selectedSuggestionIndex ? "bg-gray-100" : "hover:bg-gray-50"
              }`}
              onClick={() => handleSuggestionClick(suggestion)}
              role="option"
              aria-selected={index === selectedSuggestionIndex}
            >
              <div>
                <div className="font-medium">{suggestion.name}</div>
                <div className="text-sm text-gray-500">{suggestion.category}</div>
              </div>
              <ArrowRight className="h-4 w-4 text-gray-400" />
            </div>
          ))}
        </div>
      )}

      <Sheet open={isBarcodeScannerOpen} onOpenChange={setIsBarcodeScannerOpen}>
        <SheetContent side="bottom" className="h-[90vh]">
          <div className="h-full flex flex-col">
            <h2 className="text-lg font-semibold mb-4">Scan Barcode</h2>
            <div className="flex-1">
              <BarcodeScanner onDetected={handleBarcodeDetected} />
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
