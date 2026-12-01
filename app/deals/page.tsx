"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Tag, Percent, Upload, Wallet } from "lucide-react"
import { OfferCard } from "@/components/offer-card"
import { CashbackUploader } from "@/components/cashback-uploader"

interface Offer {
  id: string
  title: string
  description: string
  brand: string
  store: string
  image: string
  type: "cashback" | "coupon"
  value_type: "percentage" | "fixed"
  value_amount: number
  start_date: string
  end_date: string
  is_active: boolean
  coupon_code?: string
}

export default function DealsPage() {
  const [offers, setOffers] = useState<Offer[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [cashbackOffers, setCashbackOffers] = useState<Offer[]>([])

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const response = await fetch("/api/offers")
        const data = await response.json()
        setOffers(data)
        setCashbackOffers(data.filter((offer: Offer) => offer.type === "cashback"))
        setIsLoading(false)
      } catch (error) {
        console.error("Error fetching offers:", error)
        setIsLoading(false)
      }
    }

    fetchOffers()
  }, [])

  const filteredOffers = offers.filter((offer) => {
    const matchesSearch =
      offer.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      offer.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      offer.brand.toLowerCase().includes(searchQuery.toLowerCase())

    if (activeTab === "all") return matchesSearch
    if (activeTab === "cashback") return matchesSearch && offer.type === "cashback"
    if (activeTab === "coupons") return matchesSearch && offer.type === "coupon"

    return matchesSearch
  })

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold">Deals & Cashback</h1>
          <p className="text-muted-foreground">Save money with exclusive coupons and cashback offers</p>
        </div>
      </div>

      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <TabsList className="max-w-full justify-start overflow-x-auto scrollbar-hide">
            <TabsTrigger value="all">All Offers</TabsTrigger>
            <TabsTrigger value="cashback">
              <Tag className="h-4 w-4 mr-2" />
              Cashback
            </TabsTrigger>
            <TabsTrigger value="coupons">
              <Percent className="h-4 w-4 mr-2" />
              Coupons
            </TabsTrigger>
            <TabsTrigger value="upload">
              <Upload className="h-4 w-4 mr-2" />
              Upload Receipt
            </TabsTrigger>
            <TabsTrigger value="rewards">
              <Wallet className="h-4 w-4 mr-2" />
              My Rewards
            </TabsTrigger>
          </TabsList>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search offers..."
              className="pl-10 w-full sm:w-[300px]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <TabsContent value="all" className="space-y-4">
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
          ) : filteredOffers.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No offers found matching your search.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredOffers.map((offer) => (
                <OfferCard key={offer.id} offer={offer} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="cashback" className="space-y-4">
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
          ) : filteredOffers.filter((offer) => offer.type === "cashback").length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No cashback offers found matching your search.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredOffers
                .filter((offer) => offer.type === "cashback")
                .map((offer) => (
                  <OfferCard key={offer.id} offer={offer} />
                ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="coupons" className="space-y-4">
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
          ) : filteredOffers.filter((offer) => offer.type === "coupon").length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No coupon offers found matching your search.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredOffers
                .filter((offer) => offer.type === "coupon")
                .map((offer) => (
                  <OfferCard key={offer.id} offer={offer} />
                ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="upload" className="space-y-4">
          <CashbackUploader offers={cashbackOffers} />
        </TabsContent>

        <TabsContent value="rewards" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>My Rewards</CardTitle>
              <CardDescription>Track your cashback and rewards</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Available Balance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">€12.50</div>
                    <Button className="mt-2 w-full">Withdraw</Button>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Pending Cashback</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">€5.00</div>
                    <p className="text-xs text-muted-foreground mt-1">Processing in 2-3 days</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Total Earned</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">€47.25</div>
                    <p className="text-xs text-muted-foreground mt-1">All time earnings</p>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Recent Transactions</h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Cashback from Amazon</p>
                      <p className="text-sm text-muted-foreground">Dec 15, 2024</p>
                    </div>
                    <div className="text-green-600 font-semibold">+€2.50</div>
                  </div>
                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Cashback from eBay</p>
                      <p className="text-sm text-muted-foreground">Dec 12, 2024</p>
                    </div>
                    <div className="text-green-600 font-semibold">+€1.75</div>
                  </div>
                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Withdrawal to Bank</p>
                      <p className="text-sm text-muted-foreground">Dec 10, 2024</p>
                    </div>
                    <div className="text-red-600 font-semibold">-€15.00</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
