"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, ArrowRight, Building, Check, MapPin, Store, Upload, User } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const steps = [
  {
    id: "business-info",
    name: "Business Information",
    icon: Building,
    fields: ["businessName", "businessType", "description"],
  },
  {
    id: "contact-info",
    name: "Contact Information",
    icon: User,
    fields: ["contactName", "email", "phone"],
  },
  {
    id: "location",
    name: "Store Location",
    icon: MapPin,
    fields: ["address", "city", "postalCode", "country"],
  },
  {
    id: "store-details",
    name: "Store Details",
    icon: Store,
    fields: ["openingHours", "website", "logo"],
  },
]

export default function PartnerRegisterPage() {
  const [step, setStep] = useState(0)
  const [formData, setFormData] = useState({
    businessName: "",
    businessType: "",
    description: "",
    contactName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    country: "",
    openingHours: "",
    website: "",
    logo: "/placeholder.svg?height=100&width=100",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const router = useRouter()
  const { toast } = useToast()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      const reader = new FileReader()
      reader.onloadend = () => {
        const result = reader.result as string
        setLogoPreview(result)
        setFormData((prev) => ({ ...prev, logo: result }))
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // In a real app, this would create the business in Supabase
      await new Promise((resolve) => setTimeout(resolve, 1500))

      toast({
        title: "Registration successful",
        description: "Your business account has been created and is awaiting approval.",
      })

      // Redirect to a success page or login
      router.push("/partner-success")
    } catch (error) {
      toast({
        title: "Error creating account",
        description: "There was an error creating your account. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const nextStep = () => {
    if (step < steps.length - 1) {
      setStep(step + 1)
    }
  }

  const prevStep = () => {
    if (step > 0) {
      setStep(step - 1)
    }
  }

  const isStepValid = () => {
    const currentStepFields = steps[step].fields
    return currentStepFields.every((field) => {
      // Skip validation for optional fields
      if (field === "website" || field === "logo") return true
      return formData[field as keyof typeof formData]
    })
  }

  return (
    <div className="container mx-auto px-4 py-6 sm:py-8">
      <div className="max-w-3xl mx-auto">
        <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to home
        </Link>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Partner Registration</CardTitle>
            <CardDescription>Join our marketplace and reach more customers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-8">
              <div className="flex items-center justify-center mb-6">
                <div className="flex-1 flex items-center">
                  {steps.map((s, i) => (
                    <div key={s.id} className="flex-1 flex items-center">
                      <div
                        className={`relative flex h-10 w-10 items-center justify-center rounded-full ${
                          i < step ? "bg-primary" : i === step ? "bg-primary" : "bg-muted"
                        } text-white`}
                      >
                        {i < step ? <Check className="h-5 w-5" /> : <s.icon className="h-5 w-5" />}
                      </div>
                      {i < steps.length - 1 && (
                        <div className={`h-1 flex-1 ${i < step ? "bg-primary" : "bg-muted"}`}></div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div className="text-center">
                <h3 className="font-medium text-lg">{steps[step].name}</h3>
                <p className="text-sm text-muted-foreground">
                  Step {step + 1} of {steps.length}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              {step === 0 && (
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="businessName">Business Name *</Label>
                    <Input
                      id="businessName"
                      name="businessName"
                      value={formData.businessName}
                      onChange={handleChange}
                      placeholder="Enter your business name"
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="businessType">Business Type *</Label>
                    <Select
                      name="businessType"
                      value={formData.businessType}
                      onValueChange={(value) => setFormData((prev) => ({ ...prev, businessType: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select business type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="supermarket">Supermarket</SelectItem>
                        <SelectItem value="grocery">Grocery Store</SelectItem>
                        <SelectItem value="specialty">Specialty Food Store</SelectItem>
                        <SelectItem value="convenience">Convenience Store</SelectItem>
                        <SelectItem value="health">Health Food Store</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="description">Business Description *</Label>
                    <Textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Tell us about your business"
                      rows={3}
                      required
                    />
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="contactName">Contact Person *</Label>
                    <Input
                      id="contactName"
                      name="contactName"
                      value={formData.contactName}
                      onChange={handleChange}
                      placeholder="Enter full name"
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter email address"
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter phone number"
                      required
                    />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="address">Street Address *</Label>
                    <Input
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Enter street address"
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="Enter city"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="postalCode">Postal Code *</Label>
                      <Input
                        id="postalCode"
                        name="postalCode"
                        value={formData.postalCode}
                        onChange={handleChange}
                        placeholder="Enter postal code"
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="country">Country *</Label>
                      <Input
                        id="country"
                        name="country"
                        value={formData.country}
                        onChange={handleChange}
                        placeholder="Enter country"
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="openingHours">Opening Hours *</Label>
                    <Input
                      id="openingHours"
                      name="openingHours"
                      value={formData.openingHours}
                      onChange={handleChange}
                      placeholder="e.g. Mon-Fri: 9AM-8PM, Sat-Sun: 10AM-6PM"
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="website">Website (Optional)</Label>
                    <Input
                      id="website"
                      name="website"
                      value={formData.website}
                      onChange={handleChange}
                      placeholder="Enter website URL"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="logo">Business Logo (Optional)</Label>
                    <div className="flex items-center gap-4">
                      <div className="relative h-20 w-20 overflow-hidden rounded-lg border">
                        <Image src={logoPreview || formData.logo} alt="Business logo" fill className="object-cover" />
                      </div>
                      <label htmlFor="logo-upload" className="cursor-pointer">
                        <div className="flex items-center gap-2 rounded-md border px-3 py-2 hover:bg-muted">
                          <Upload className="h-4 w-4" />
                          <span>Upload Logo</span>
                        </div>
                        <input
                          id="logo-upload"
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-8 flex items-center justify-between">
                <Button type="button" variant="outline" onClick={prevStep} disabled={step === 0}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                {step < steps.length - 1 ? (
                  <Button type="button" onClick={nextStep} disabled={!isStepValid()}>
                    Next
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button type="submit" disabled={isSubmitting || !isStepValid()}>
                    {isSubmitting ? "Submitting..." : "Complete Registration"}
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
