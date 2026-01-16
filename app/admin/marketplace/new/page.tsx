"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Upload, Save, ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { useToast } from "@/components/ui/use-toast"
import ProtectedRoute from "@/components/protected-route"
import { PERMISSIONS } from "@/lib/auth-store"

export default function CreateMarketPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [marketData, setMarketData] = useState({
    name: "",
    description: "",
    address: "",
    openHours: "",
    phone: "",
    website: "",
    email: "",
    logo: "/placeholder.svg?height=200&width=200",
    banner: "/placeholder.svg?height=400&width=1200",
  })
  const router = useRouter()
  const { toast } = useToast()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setMarketData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // In a real app, this would be an API call to create the market
      await new Promise((resolve) => setTimeout(resolve, 1500))

      toast({
        title: "Market created successfully",
        description: `${marketData.name} has been added to the marketplace.`,
      })

      // Redirect to the marketplace management page
      router.push("/admin/marketplace")
    } catch (error) {
      toast({
        title: "Error creating market",
        description: "There was an error creating the market. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <ProtectedRoute requiredPermission={PERMISSIONS.EDIT_MARKETPLACE}>
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center mb-6">
          <Button variant="ghost" onClick={() => router.back()} className="mr-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Create New Market</h1>
            <p className="text-muted-foreground">Add a new market to the Wisely marketplace</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Market Information</CardTitle>
                  <CardDescription>Enter the details of the new market</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name">Market Name *</Label>
                      <Input
                        id="name"
                        name="name"
                        value={marketData.name}
                        onChange={handleChange}
                        placeholder="Enter market name"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="description">Description *</Label>
                      <Textarea
                        id="description"
                        name="description"
                        value={marketData.description}
                        onChange={handleChange}
                        placeholder="Enter market description"
                        rows={4}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="address">Address *</Label>
                        <Input
                          id="address"
                          name="address"
                          value={marketData.address}
                          onChange={handleChange}
                          placeholder="Enter market address"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="openHours">Opening Hours *</Label>
                        <Input
                          id="openHours"
                          name="openHours"
                          value={marketData.openHours}
                          onChange={handleChange}
                          placeholder="e.g. 9:00 - 21:00"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          name="phone"
                          value={marketData.phone}
                          onChange={handleChange}
                          placeholder="Enter phone number"
                        />
                      </div>
                      <div>
                        <Label htmlFor="website">Website</Label>
                        <Input
                          id="website"
                          name="website"
                          value={marketData.website}
                          onChange={handleChange}
                          placeholder="Enter website URL"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={marketData.email}
                        onChange={handleChange}
                        placeholder="Enter email address"
                        required
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle>Market Media</CardTitle>
                  <CardDescription>Upload logo and banner images</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label htmlFor="logo">Logo</Label>
                    <div className="mt-2 flex flex-col items-center gap-4">
                      <div className="relative h-40 w-40 rounded-lg overflow-hidden border">
                        <Image
                          src={marketData.logo || "/placeholder.svg"}
                          alt="Market logo"
                          fill
                          className="object-cover"
                        />
                      </div>
                      <Button variant="outline" className="w-full">
                        <Upload className="mr-2 h-4 w-4" />
                        Upload Logo
                      </Button>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="banner">Banner</Label>
                    <div className="mt-2 flex flex-col items-center gap-4">
                      <div className="relative h-32 w-full rounded-lg overflow-hidden border">
                        <Image
                          src={marketData.banner || "/placeholder.svg"}
                          alt="Market banner"
                          fill
                          className="object-cover"
                        />
                      </div>
                      <Button variant="outline" className="w-full">
                        <Upload className="mr-2 h-4 w-4" />
                        Upload Banner
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              className="mr-2"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" className="bg-green-600 hover:bg-green-700" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  Creating...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Create Market
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </ProtectedRoute>
  )
}
