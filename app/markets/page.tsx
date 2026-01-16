"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { MapPin, Search, Phone, Clock, ExternalLink } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

// Mock data for markets
const mockMarkets = [
  {
    id: "mercadona-1",
    name: "Mercadona",
    logo: "/placeholder.svg?height=100&width=100",
    distance: 0.8,
    address: "Calle Gran Vía 1, Madrid",
    openHours: "9:00 - 21:30",
    phone: "+34 900 500 103",
    website: "https://www.mercadona.es",
    features: ["Parking", "Delivery", "Fresh Bakery", "Butcher"],
  },
  {
    id: "lidl-1",
    name: "Lidl",
    logo: "/placeholder.svg?height=100&width=100",
    distance: 1.2,
    address: "Calle Alcalá 45, Madrid",
    openHours: "8:30 - 22:00",
    phone: "+34 900 958 311",
    website: "https://www.lidl.es",
    features: ["Parking", "Weekly Offers", "Bakery"],
  },
  {
    id: "carrefour-1",
    name: "Carrefour",
    logo: "/placeholder.svg?height=100&width=100",
    distance: 1.5,
    address: "Calle Serrano 61, Madrid",
    openHours: "9:00 - 22:00",
    phone: "+34 914 908 900",
    website: "https://www.carrefour.es",
    features: ["Parking", "Delivery", "Electronics", "Clothing"],
  },
  {
    id: "dia-1",
    name: "Dia",
    logo: "/placeholder.svg?height=100&width=100",
    distance: 1.7,
    address: "Calle Mayor 10, Madrid",
    openHours: "9:00 - 21:00",
    phone: "+34 915 276 800",
    website: "https://www.dia.es",
    features: ["Budget Friendly", "Local Products"],
  },
  {
    id: "alcampo-1",
    name: "Alcampo",
    logo: "/placeholder.svg?height=100&width=100",
    distance: 2.3,
    address: "Calle Princesa 5, Madrid",
    openHours: "9:00 - 22:00",
    phone: "+34 914 670 700",
    website: "https://www.alcampo.es",
    features: ["Parking", "Large Selection", "Delivery", "Home Goods"],
  },
  {
    id: "eroski-1",
    name: "Eroski",
    logo: "/placeholder.svg?height=100&width=100",
    distance: 2.8,
    address: "Calle Goya 25, Madrid",
    openHours: "8:00 - 21:00",
    phone: "+34 944 110 000",
    website: "https://www.eroski.es",
    features: ["Organic Products", "Local Producers"],
  },
]

export default function MarketsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [markets, setMarkets] = useState(mockMarkets)

  const filteredMarkets = markets.filter(
    (market) =>
      market.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      market.address.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <MapPin className="h-8 w-8 text-green-600" />
            Nearby Markets
          </h1>
          <p className="text-muted-foreground">Find supermarkets near you and compare prices</p>
        </div>
      </div>

      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name or address..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMarkets.map((market) => (
          <Card key={market.id} className="overflow-hidden">
            <CardContent className="p-0">
              <div className="p-4 flex items-center gap-4 border-b">
                <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-100">
                  <Image src={market.logo || "/placeholder.svg"} alt={market.name} fill className="object-cover" />
                </div>
                <div>
                  <h3 className="font-medium text-lg">
                    <Link href={`/supermarket/${market.id}`} className="hover:text-green-600">
                      {market.name}
                    </Link>
                  </h3>
                  <p className="text-sm text-muted-foreground flex items-center">
                    <MapPin className="h-3 w-3 mr-1" />
                    {market.distance} km away
                  </p>
                </div>
              </div>
              <div className="p-4">
                <div className="space-y-2 mb-4">
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <span className="text-sm">{market.address}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <span className="text-sm">{market.openHours}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <span className="text-sm">{market.phone}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1 mb-4">
                  {market.features.map((feature, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {feature}
                    </Badge>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Link href={`/supermarket/${market.id}`} className="flex-1">
                    <Button className="w-full bg-green-600 hover:bg-green-700">View Store</Button>
                  </Link>
                  <Link href={market.website} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="icon">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
