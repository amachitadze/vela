"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  MapPin,
  Phone,
  Clock,
  ExternalLink,
  ShoppingCart,
  ArrowLeft,
  Car,
  Truck,
  CroissantIcon as Bread,
  Utensils,
  CreditCard,
  ShoppingBag,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

// Mock data for supermarkets
const mockSupermarkets = [
  {
    id: "mercadona-1",
    name: "Mercadona",
    logo: "/placeholder.svg?height=100&width=100",
    banner: "/placeholder.svg?height=300&width=1200",
    description: "Mercadona is a Spanish supermarket chain. It is the largest supermarket chain in Spain.",
    distance: 0.8,
    address: "Calle Gran Vía 1, Madrid",
    openHours: "9:00 - 21:30",
    phone: "+34 900 500 103",
    website: "https://www.mercadona.es",
    features: ["Parking", "Delivery", "Fresh Bakery", "Butcher"],
    deals: [
      {
        id: "deal-1",
        title: "Weekend Special: 20% off Fresh Produce",
        description: "Get 20% off all fresh fruits and vegetables this weekend",
        validUntil: "2023-06-30",
        price: 7.99,
        originalPrice: 9.99,
        image: "/placeholder.svg?height=200&width=200",
      },
      {
        id: "deal-2",
        title: "Buy 2 Get 1 Free on Dairy Products",
        description: "Buy any 2 dairy products and get the 3rd one free",
        validUntil: "2023-07-15",
        price: 4.49,
        originalPrice: 6.99,
        image: "/placeholder.svg?height=200&width=200",
      },
    ],
    popularProducts: [
      {
        id: "1",
        name: "Olive Oil Extra Virgin",
        image: "/placeholder.svg?height=200&width=200",
        price: 6.49,
        originalPrice: 8.99,
        category: "oils",
      },
      {
        id: "2",
        name: "Fresh Avocados (Pack of 4)",
        image: "/placeholder.svg?height=200&width=200",
        price: 3.49,
        originalPrice: 4.99,
        category: "fruits",
      },
      {
        id: "3",
        name: "Serrano Ham (100g)",
        image: "/placeholder.svg?height=200&width=200",
        price: 5.99,
        originalPrice: 7.99,
        category: "meat",
      },
    ],
  },
  {
    id: "lidl-1",
    name: "Lidl",
    logo: "/placeholder.svg?height=100&width=100",
    banner: "/placeholder.svg?height=300&width=1200",
    description:
      "Lidl is a German international discount supermarket chain that operates over 11,000 stores across Europe and the United States.",
    distance: 1.2,
    address: "Calle Alcalá 45, Madrid",
    openHours: "8:30 - 22:00",
    phone: "+34 900 958 311",
    website: "https://www.lidl.es",
    features: ["Parking", "Weekly Offers", "Bakery"],
    deals: [
      {
        id: "deal-1",
        title: "Weekly Offers: Up to 50% off",
        description: "Check out our weekly offers with discounts up to 50%",
        validUntil: "2023-06-25",
        price: 2.99,
        originalPrice: 5.99,
        image: "/placeholder.svg?height=200&width=200",
      },
    ],
    popularProducts: [
      {
        id: "4",
        name: "Spanish Manchego Cheese",
        image: "/placeholder.svg?height=200&width=200",
        price: 9.99,
        originalPrice: 12.99,
        category: "dairy",
      },
      {
        id: "5",
        name: "Organic Milk (1L)",
        image: "/placeholder.svg?height=200&width=200",
        price: 1.19,
        originalPrice: 1.49,
        category: "dairy",
      },
    ],
  },
]

export default function SupermarketPage() {
  const params = useParams()
  const [supermarket, setSupermarket] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // In a real app, we would fetch this from an API
    const foundSupermarket = mockSupermarkets.find((s) => s.id === params.id)
    setSupermarket(foundSupermarket)
    setLoading(false)
  }, [params.id])

  if (loading) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>
  }

  if (!supermarket) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold">Supermarket not found</h1>
        <Link href="/markets" className="text-green-600 hover:underline">
          Return to markets
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/markets" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to markets
      </Link>

      <div className="relative w-full h-48 md:h-64 rounded-lg overflow-hidden mb-6">
        <Image src={supermarket.banner || "/placeholder.svg"} alt={supermarket.name} fill className="object-cover" />
        <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="text-center">
            <div className="bg-white p-4 rounded-lg inline-block mb-4">
              <Image
                src={supermarket.logo || "/placeholder.svg"}
                alt={supermarket.name}
                width={80}
                height={80}
                className="object-contain"
              />
            </div>
            <h1 className="text-3xl font-bold text-white">{supermarket.name}</h1>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
        <div className="md:col-span-2">
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4">About {supermarket.name}</h2>
              <p className="text-muted-foreground mb-6">{supermarket.description}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start gap-2">
                  <MapPin className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <h3 className="font-medium">Address</h3>
                    <p className="text-sm text-muted-foreground">{supermarket.address}</p>
                    <p className="text-sm text-muted-foreground">{supermarket.distance} km away</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <h3 className="font-medium">Opening Hours</h3>
                    <p className="text-sm text-muted-foreground">{supermarket.openHours}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Phone className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <h3 className="font-medium">Contact</h3>
                    <p className="text-sm text-muted-foreground">{supermarket.phone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <ExternalLink className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <h3 className="font-medium">Website</h3>
                    <a
                      href={supermarket.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-green-600 hover:underline"
                    >
                      {supermarket.website}
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="font-medium mb-2">Features</h3>
                <div className="flex flex-wrap gap-2">
                  {supermarket.features.map((feature: string, index: number) => {
                    // Map features to appropriate icons
                    const getFeatureIcon = (feature: string) => {
                      switch (feature.toLowerCase()) {
                        case "parking":
                          return <Car className="h-3.5 w-3.5 mr-1" />
                        case "delivery":
                          return <Truck className="h-3.5 w-3.5 mr-1" />
                        case "fresh bakery":
                        case "bakery":
                          return <Bread className="h-3.5 w-3.5 mr-1" />
                        case "butcher":
                          return <Utensils className="h-3.5 w-3.5 mr-1" />
                        case "weekly offers":
                          return <CreditCard className="h-3.5 w-3.5 mr-1" />
                        default:
                          return <ShoppingBag className="h-3.5 w-3.5 mr-1" />
                      }
                    }

                    return (
                      <Badge key={index} variant="outline" className="flex items-center">
                        {getFeatureIcon(feature)}
                        {feature}
                      </Badge>
                    )
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4">Current Deals</h2>
              {supermarket.deals.length > 0 ? (
                <div className="space-y-4">
                  {supermarket.deals.map((deal: any) => (
                    <div key={deal.id} className="p-3 border rounded-lg">
                      <h3 className="font-medium text-green-600">{deal.title}</h3>
                      <p className="text-sm text-muted-foreground">{deal.description}</p>
                      <p className="text-xs text-muted-foreground mt-2">Valid until: {deal.validUntil}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">No current deals available.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Tabs defaultValue="discounts" className="mb-8">
        <TabsList>
          <TabsTrigger value="discounts">Current Discounts</TabsTrigger>
          <TabsTrigger value="products">Popular Products</TabsTrigger>
          <TabsTrigger value="delivery">Delivery Options</TabsTrigger>
          <TabsTrigger value="reviews">Store Reviews</TabsTrigger>
        </TabsList>
        <TabsContent value="discounts" className="mt-6">
          {supermarket.deals.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {supermarket.deals.map((deal: any) => (
                <Card key={deal.id} className="overflow-hidden">
                  <CardContent className="p-0">
                    <div className="relative h-48 w-full">
                      <Image
                        src={deal.image || "/placeholder.svg?height=200&width=200"}
                        alt={deal.title}
                        fill
                        className="object-cover"
                      />
                      <div className="absolute top-2 right-2">
                        <Badge className="bg-green-600 hover:bg-green-700">
                          {Math.round(((deal.originalPrice - deal.price) / deal.originalPrice) * 100)}% OFF
                        </Badge>
                      </div>
                      <div className="absolute bottom-2 left-2">
                        <Badge variant="outline" className="bg-white text-black">
                          {new Date(deal.validUntil) > new Date()
                            ? `${Math.ceil((new Date(deal.validUntil).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days left`
                            : "Expired"}
                        </Badge>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-medium mb-2">
                        <Link href={`/deals/${deal.id}`} className="hover:text-green-600">
                          {deal.title}
                        </Link>
                      </h3>
                      <p className="text-sm text-muted-foreground mb-3">{deal.description}</p>
                      <div className="flex justify-between items-center mb-4">
                        <div>
                          <span className="font-bold text-green-600">€{deal.price.toFixed(2)}</span>
                          {deal.originalPrice && (
                            <span className="text-sm text-muted-foreground line-through ml-2">
                              €{deal.originalPrice.toFixed(2)}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Valid until: {new Date(deal.validUntil).toLocaleDateString()}
                        </div>
                      </div>
                      <Button className="w-full bg-green-600 hover:bg-green-700">
                        <ShoppingCart className="mr-2 h-4 w-4" />
                        Add to List
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No current discounts available.</p>
          )}
        </TabsContent>
        <TabsContent value="products" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {supermarket.popularProducts.map((product: any) => (
              <Card key={product.id} className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="relative h-48 w-full">
                    <Image src={product.image || "/placeholder.svg"} alt={product.name} fill className="object-cover" />
                  </div>
                  <div className="p-4">
                    <h3 className="font-medium mb-2">
                      <Link href={`/product/${product.id}`} className="hover:text-green-600">
                        {product.name}
                      </Link>
                    </h3>
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <span className="font-bold text-green-600">€{product.price.toFixed(2)}</span>
                        {product.originalPrice && (
                          <span className="text-sm text-muted-foreground line-through ml-2">
                            €{product.originalPrice.toFixed(2)}
                          </span>
                        )}
                      </div>
                      <Badge>{product.category}</Badge>
                    </div>
                    <Button className="w-full bg-green-600 hover:bg-green-700">
                      <ShoppingCart className="mr-2 h-4 w-4" />
                      Add to List
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="delivery" className="mt-6">
          <DeliveryOptions supermarket={supermarket} />
        </TabsContent>
        <TabsContent value="reviews" className="mt-6">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">Customer Reviews</h2>
                <div className="flex items-center mt-1">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <svg
                        key={star}
                        className={`w-5 h-5 ${star <= 4 ? "text-yellow-400" : "text-gray-300"}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118l-2.8-2.034c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                      </svg>
                    ))}
                  </div>
                  <p className="ml-2 text-sm text-gray-600">4.0 out of 5 stars • 24 reviews</p>
                </div>
              </div>
              <Button variant="outline">Write a Review</Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="col-span-1 md:col-span-2 space-y-4">
                {[
                  {
                    id: 1,
                    name: "Maria Garcia",
                    rating: 5,
                    date: "2023-05-15",
                    comment:
                      "Great selection of fresh produce and friendly staff. The prices are reasonable and they often have good deals.",
                    helpful: 12,
                  },
                  {
                    id: 2,
                    name: "Juan Rodriguez",
                    rating: 4,
                    date: "2023-04-22",
                    comment:
                      "I shop here regularly. Good quality products but sometimes it gets too crowded during weekends.",
                    helpful: 8,
                  },
                  {
                    id: 3,
                    name: "Ana Martinez",
                    rating: 3,
                    date: "2023-03-10",
                    comment:
                      "Decent supermarket but their delivery service could be improved. Sometimes items are missing from my order.",
                    helpful: 5,
                  },
                ].map((review) => (
                  <Card key={review.id} className="p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium">{review.name}</h3>
                        <div className="flex items-center mt-1">
                          <div className="flex">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <svg
                                key={star}
                                className={`w-4 h-4 ${star <= review.rating ? "text-yellow-400" : "text-gray-300"}`}
                                fill="currentColor"
                                viewBox="0 0 20 20"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118l-2.8-2.034c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                              </svg>
                            ))}
                          </div>
                          <p className="ml-2 text-xs text-gray-500">{review.date}</p>
                        </div>
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-gray-600">{review.comment}</p>
                    <div className="mt-3 flex items-center text-sm text-gray-500">
                      <button className="flex items-center text-gray-500 hover:text-gray-700">
                        <svg
                          className="w-4 h-4 mr-1"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"
                          ></path>
                        </svg>
                        Helpful ({review.helpful})
                      </button>
                      <span className="mx-2">•</span>
                      <button className="text-gray-500 hover:text-gray-700">Report</button>
                    </div>
                  </Card>
                ))}
              </div>

              <div>
                <Card className="p-4">
                  <h3 className="font-medium mb-3">Rating Distribution</h3>
                  <div className="space-y-2">
                    {[5, 4, 3, 2, 1].map((rating) => (
                      <div key={rating} className="flex items-center">
                        <span className="text-sm text-gray-600 w-3">{rating}</span>
                        <svg
                          className="w-4 h-4 text-yellow-400 ml-1"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118l-2.8-2.034c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                        </svg>
                        <div className="w-full bg-gray-200 rounded-full h-2.5 ml-2">
                          <div
                            className="bg-yellow-400 h-2.5 rounded-full"
                            style={{
                              width:
                                rating === 5
                                  ? "45%"
                                  : rating === 4
                                    ? "30%"
                                    : rating === 3
                                      ? "15%"
                                      : rating === 2
                                        ? "7%"
                                        : "3%",
                            }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600 ml-2">
                          {rating === 5
                            ? "45%"
                            : rating === 4
                              ? "30%"
                              : rating === 3
                                ? "15%"
                                : rating === 2
                                  ? "7%"
                                  : "3%"}
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function DeliveryOptions({ supermarket }: { supermarket: any }) {
  const [selectedDeliveryMethod, setSelectedDeliveryMethod] = useState<string | null>(null)

  // Mock delivery services
  const deliveryServices = [
    {
      id: "glovo",
      name: "Glovo",
      logo: "/placeholder.svg?height=60&width=60",
      deliveryTime: "30-45 min",
      deliveryFee: 3.99,
      minOrder: 15,
    },
    {
      id: "wolt",
      name: "Wolt",
      logo: "/placeholder.svg?height=60&width=60",
      deliveryTime: "35-50 min",
      deliveryFee: 3.49,
      minOrder: 10,
    },
    {
      id: "ubereats",
      name: "Uber Eats",
      logo: "/placeholder.svg?height=60&width=60",
      deliveryTime: "25-40 min",
      deliveryFee: 4.49,
      minOrder: 12,
    },
    {
      id: "store-pickup",
      name: "Store Pickup",
      logo: "/placeholder.svg?height=60&width=60",
      deliveryTime: "Ready in 2 hours",
      deliveryFee: 0,
      minOrder: 0,
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-4">Choose how you want to receive your groceries</h2>
        <p className="text-muted-foreground mb-6">
          Select a delivery method to get your groceries from {supermarket.name}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {deliveryServices.map((service) => (
          <Card
            key={service.id}
            className={`cursor-pointer transition-colors ${
              selectedDeliveryMethod === service.id ? "border-green-500 bg-green-50" : "hover:border-gray-300"
            }`}
            onClick={() => setSelectedDeliveryMethod(service.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12 rounded-full overflow-hidden bg-gray-100">
                  <Image src={service.logo || "/placeholder.svg"} alt={service.name} fill className="object-cover" />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium">{service.name}</h4>
                  <div className="flex flex-col text-xs text-muted-foreground">
                    <span>{service.deliveryTime}</span>
                    {service.deliveryFee > 0 ? (
                      <span>€{service.deliveryFee.toFixed(2)} delivery fee</span>
                    ) : (
                      <span>Free</span>
                    )}
                    {service.minOrder > 0 && <span>Min. order: €{service.minOrder.toFixed(2)}</span>}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedDeliveryMethod && (
        <div className="mt-6 pt-6 border-t">
          <Button className="w-full bg-green-600 hover:bg-green-700">
            Continue with {deliveryServices.find((s) => s.id === selectedDeliveryMethod)?.name}
          </Button>
        </div>
      )}
    </div>
  )
}
