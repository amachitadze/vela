"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, Upload, CalendarIcon, Info } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { format } from "date-fns"
import ProtectedRoute from "@/components/protected-route"

export default function CreateAdPage() {
  const [adData, setAdData] = useState({
    title: "",
    description: "",
    location: "top_banner", // top_banner, mid_deals, after_list
    image: "/placeholder.svg?height=400&width=1200",
    linkUrl: "",
    startDate: new Date(),
    endDate: new Date(new Date().setDate(new Date().getDate() + 30)), // Default to 30 days
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const router = useRouter()
  const { toast } = useToast()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setAdData((prev) => ({ ...prev, [name]: value }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      const reader = new FileReader()
      reader.onloadend = () => {
        const result = reader.result as string
        setImagePreview(result)
        setAdData((prev) => ({ ...prev, image: result }))
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDateChange = (field: "startDate" | "endDate", date: Date | undefined) => {
    if (date) {
      setAdData((prev) => ({ ...prev, [field]: date }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // In a real app, this would create the ad in Supabase
      await new Promise((resolve) => setTimeout(resolve, 1500))

      toast({
        title: "Ad created successfully",
        description: "Your ad has been submitted for approval.",
      })

      // Redirect to the partner dashboard
      router.push("/partner/dashboard")
    } catch (error) {
      toast({
        title: "Error creating ad",
        description: "There was an error creating your ad. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const getLocationDescription = (location: string) => {
    switch (location) {
      case "top_banner":
        return "Shown at the top of the homepage, maximum visibility."
      case "mid_deals":
        return "Displayed in the deals section, targeting shoppers looking for discounts."
      case "after_list":
        return "Appears after shopping lists, ideal for complementary products."
      default:
        return ""
    }
  }

  const getDimensionsInfo = (location: string) => {
    switch (location) {
      case "top_banner":
        return "1200×300px (3:1 ratio)"
      case "mid_deals":
        return "800×400px (2:1 ratio)"
      case "after_list":
        return "600×600px (1:1 ratio)"
      default:
        return ""
    }
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <Link
          href="/partner/dashboard"
          className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Link>

        <h1 className="text-3xl font-bold mb-6">Create New Advertisement</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit}>
              <Card>
                <CardHeader>
                  <CardTitle>Ad Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="title">Ad Title</Label>
                    <Input
                      id="title"
                      name="title"
                      value={adData.title}
                      onChange={handleChange}
                      placeholder="Enter ad title"
                      required
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      name="description"
                      value={adData.description}
                      onChange={handleChange}
                      placeholder="Enter ad description"
                      rows={3}
                      required
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="linkUrl">Destination URL</Label>
                    <Input
                      id="linkUrl"
                      name="linkUrl"
                      value={adData.linkUrl}
                      onChange={handleChange}
                      placeholder="https://"
                      type="url"
                      required
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="location">Ad Location</Label>
                    <Select
                      name="location"
                      value={adData.location}
                      onValueChange={(value) => setAdData((prev) => ({ ...prev, location: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select ad location" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="top_banner">Top Banner</SelectItem>
                        <SelectItem value="mid_deals">Mid Deals</SelectItem>
                        <SelectItem value="after_list">After List</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground">{getLocationDescription(adData.location)}</p>
                  </div>

                  <div className="grid gap-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="image">Ad Image</Label>
                      <div className="flex items-center text-xs text-muted-foreground">
                        <Info className="h-3 w-3 mr-1" />
                        Recommended size: {getDimensionsInfo(adData.location)}
                      </div>
                    </div>

                    <div className="border rounded-lg p-4">
                      <div className="relative h-40 w-full overflow-hidden rounded-lg border mb-4">
                        <Image src={imagePreview || adData.image} alt="Ad preview" fill className="object-cover" />
                      </div>

                      <div className="flex justify-center">
                        <label htmlFor="image-upload" className="cursor-pointer">
                          <div className="flex items-center gap-2 rounded-md border px-3 py-2 hover:bg-muted">
                            <Upload className="h-4 w-4" />
                            <span>Upload Image</span>
                          </div>
                          <input
                            id="image-upload"
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label>Start Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="justify-start text-left font-normal">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {adData.startDate ? format(adData.startDate, "PPP") : "Select date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={adData.startDate}
                            onSelect={(date) => handleDateChange("startDate", date)}
                            autoFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="grid gap-2">
                      <Label>End Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="justify-start text-left font-normal">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {adData.endDate ? format(adData.endDate, "PPP") : "Select date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={adData.endDate}
                            onSelect={(date) => handleDateChange("endDate", date)}
                            startMonth={adData.startDate}
                            disabled={adData.startDate ? { before: adData.startDate } : undefined}
                            autoFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="flex justify-between">
                  <Button variant="outline" type="button" onClick={() => router.push("/partner/dashboard")}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Creating..." : "Create Ad"}
                  </Button>
                </CardFooter>
              </Card>
            </form>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Ad Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="desktop" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="desktop">Desktop</TabsTrigger>
                    <TabsTrigger value="mobile">Mobile</TabsTrigger>
                  </TabsList>
                  <TabsContent value="desktop">
                    <div className="border rounded-lg p-2 mt-4">
                      <div className="bg-white p-4 rounded shadow-sm">
                        <div className="relative h-32 w-full rounded-lg overflow-hidden border mb-4">
                          <Image src={imagePreview || adData.image} alt="Ad preview" fill className="object-cover" />
                          <div className="absolute top-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                            Sponsored
                          </div>
                        </div>
                        <h3 className="font-medium mb-1">{adData.title || "Your Ad Title"}</h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          {adData.description || "Your ad description will appear here."}
                        </p>
                        <div className="flex justify-end">
                          <Button size="sm" variant="outline">
                            Learn More
                          </Button>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                  <TabsContent value="mobile">
                    <div className="border rounded-lg p-2 mt-4 max-w-[320px] mx-auto">
                      <div className="bg-white p-3 rounded shadow-sm">
                        <div className="relative h-40 w-full rounded-lg overflow-hidden border mb-3">
                          <Image src={imagePreview || adData.image} alt="Ad preview" fill className="object-cover" />
                          <div className="absolute top-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                            Sponsored
                          </div>
                        </div>
                        <h3 className="font-medium text-sm mb-1">{adData.title || "Your Ad Title"}</h3>
                        <p className="text-xs text-muted-foreground mb-2">
                          {adData.description || "Your ad description will appear here."}
                        </p>
                        <Button size="sm" variant="outline" className="w-full text-xs">
                          Learn More
                        </Button>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
              <CardFooter className="flex-col items-start">
                <h3 className="font-medium text-sm mb-2">Ad Placement: {adData.location.replace("_", " ")}</h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Estimated daily impressions: 200-500</li>
                  <li>• Average CTR for this location: 4.5%</li>
                  <li>• Ads in this location are subject to approval</li>
                </ul>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
