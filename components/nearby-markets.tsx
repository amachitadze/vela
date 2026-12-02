"use client"

import { useState, useEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { MapPin, ChevronLeft, ChevronRight } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"

// Mock data for nearby markets
const mockMarkets = [
  {
    id: "mercadona-1",
    name: "Mercadona",
    logo: "/placeholder.svg?height=60&width=60",
    distance: 0.8,
    address: "Calle Gran Vía 1, Madrid",
    openHours: "9:00 - 21:30",
  },
  {
    id: "lidl-1",
    name: "Lidl",
    logo: "/placeholder.svg?height=60&width=60",
    distance: 1.2,
    address: "Calle Alcalá 45, Madrid",
    openHours: "8:30 - 22:00",
  },
  {
    id: "carrefour-1",
    name: "Carrefour",
    logo: "/placeholder.svg?height=60&width=60",
    distance: 1.5,
    address: "Calle Serrano 61, Madrid",
    openHours: "9:00 - 22:00",
  },
  {
    id: "dia-1",
    name: "Dia",
    logo: "/placeholder.svg?height=60&width=60",
    distance: 1.7,
    address: "Calle Mayor 10, Madrid",
    openHours: "9:00 - 21:00",
  },
  {
    id: "alcampo-1",
    name: "Alcampo",
    logo: "/placeholder.svg?height=60&width=60",
    distance: 2.3,
    address: "Calle Princesa 5, Madrid",
    openHours: "9:00 - 22:00",
  },
  {
    id: "eroski-1",
    name: "Eroski",
    logo: "/placeholder.svg?height=60&width=60",
    distance: 2.8,
    address: "Calle Goya 25, Madrid",
    openHours: "8:00 - 21:00",
  },
]

// Default location for Madrid, Spain
const DEFAULT_LOCATION = {
  city: "Madrid",
  region: "Madrid",
  country: "Spain",
  postalCode: "28001",
}

export default function NearbyMarkets() {
  const [markets, setMarkets] = useState(mockMarkets)
  const [userLocation, setUserLocation] = useState<string | null>(null)
  const [manualLocation, setManualLocation] = useState("")
  const [showLocationDialog, setShowLocationDialog] = useState(false)
  const [isLoadingLocation, setIsLoadingLocation] = useState(false)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  useEffect(() => {
    // Initialize with default location
    setUserLocation(`${DEFAULT_LOCATION.city}, ${DEFAULT_LOCATION.country}`)

    // Sort markets by distance (using mock data)
    setMarkets([...mockMarkets].sort((a, b) => a.distance - b.distance))

    // Try to get IP-based location as a fallback
    fetchLocationByIP()
  }, [])

  const fetchLocationByIP = async () => {
    try {
      // In a real app, we would use a geolocation service API
      // For this demo, we'll simulate fetching location data
      setIsLoadingLocation(true)

      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Use default location data
      setUserLocation(`${DEFAULT_LOCATION.city}, ${DEFAULT_LOCATION.country}`)
      setIsLoadingLocation(false)

      // In a real app, we would fetch markets based on the location
      // For now, we'll just use the mock data sorted by distance
      setMarkets([...mockMarkets].sort((a, b) => a.distance - b.distance))
    } catch (error) {
      console.error("Error fetching location by IP:", error)
      setIsLoadingLocation(false)
    }
  }

  const handleManualLocationSubmit = () => {
    if (!manualLocation.trim()) {
      toast({
        title: "Location required",
        description: "Please enter your location",
        variant: "destructive",
      })
      return
    }

    // In a real app, we would geocode the address to get coordinates
    // For now, we'll just use the mock data sorted by distance
    setUserLocation(manualLocation)
    toast({
      title: "Location updated",
      description: `Using location: ${manualLocation}`,
    })
    setShowLocationDialog(false)

    // Simulate fetching nearby markets based on manual location
    // In a real app, this would be an API call with the geocoded coordinates
    setMarkets([...mockMarkets].sort((a, b) => a.distance - b.distance))
  }

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const { current } = scrollContainerRef
      const scrollAmount = 300
      if (direction === "left") {
        current.scrollBy({ left: -scrollAmount, behavior: "smooth" })
      } else {
        current.scrollBy({ left: scrollAmount, behavior: "smooth" })
      }
    }
  }

  return (
    <div className="relative">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h2 className="flex items-center gap-2 text-2xl font-bold sm:text-3xl">
          <MapPin className="h-5 w-5 text-green-600" />
          Nearby Markets
        </h2>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowLocationDialog(true)}
            className="flex items-center gap-1"
          >
            <MapPin className="h-4 w-4" />
            {isLoadingLocation ? "Loading..." : userLocation ? "Change Location" : "Set Location"}
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-full"
            onClick={() => scroll("left")}
            aria-label="Scroll left"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-full"
            onClick={() => scroll("right")}
            aria-label="Scroll right"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {userLocation && (
        <div className="mb-4 p-2 bg-green-50 border border-green-200 rounded-md text-green-800 text-sm flex items-center">
          <MapPin className="h-4 w-4 mr-2" />
          <span>Showing markets near: {userLocation}</span>
        </div>
      )}

      <div
        ref={scrollContainerRef}
        className="flex snap-x snap-mandatory scroll-px-1 gap-4 overflow-x-auto px-1 pb-4 pt-1 scrollbar-hide"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {markets.map((market) => (
          <Card key={market.id} className="w-64 flex-shrink-0 snap-start transition-shadow hover:shadow-card-hover">
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="relative w-12 h-12 rounded-full overflow-hidden bg-gray-100">
                  <Image src={market.logo || "/placeholder.svg"} alt={market.name} fill className="object-cover" />
                </div>
                <div>
                  <Link href={`/supermarket/${market.id}`} className="font-medium hover:text-green-600">
                    {market.name}
                  </Link>
                  <p className="text-sm text-muted-foreground flex items-center">
                    <MapPin className="h-3 w-3 mr-1" />
                    {market.distance} km away
                  </p>
                </div>
              </div>
              <div className="text-sm text-muted-foreground mb-3">
                <p className="truncate">{market.address}</p>
                <p>{market.openHours}</p>
              </div>
              <Link href={`/supermarket/${market.id}`}>
                <Button variant="outline" size="sm" className="w-full">
                  View Store
                </Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={showLocationDialog} onOpenChange={setShowLocationDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enter Your Location</DialogTitle>
            <DialogDescription>Please enter your address or postal code to find nearby markets</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="location">Address or Postal Code</Label>
              <Input
                id="location"
                placeholder="e.g., Calle Mayor 1, Madrid or 28013"
                value={manualLocation}
                onChange={(e) => setManualLocation(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowLocationDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleManualLocationSubmit} className="bg-green-600 hover:bg-green-700">
              Find Nearby Markets
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  )
}
