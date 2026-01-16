"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"
import { Pencil, Trash2, Plus, Search } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

// Mock data for offers
const mockOffers = [
  {
    id: "1",
    title: "20% Off Fresh Produce",
    description: "Get 20% off all fresh fruits and vegetables",
    store: "FreshMart",
    category: "Groceries",
    discountType: "percentage",
    discountValue: 20,
    startDate: "2023-05-01",
    endDate: "2023-06-01",
    isActive: true,
    featured: true,
  },
  {
    id: "2",
    title: "$5 Off Dairy Products",
    description: "Save $5 when you spend $25 or more on dairy products",
    store: "SuperValue",
    category: "Dairy",
    discountType: "fixed",
    discountValue: 5,
    startDate: "2023-05-10",
    endDate: "2023-05-25",
    isActive: true,
    featured: false,
  },
  {
    id: "3",
    title: "Buy One Get One Free - Cereal",
    description: "Buy any cereal and get another one free",
    store: "GroceryPlus",
    category: "Breakfast",
    discountType: "bogo",
    discountValue: 100,
    startDate: "2023-05-15",
    endDate: "2023-06-15",
    isActive: false,
    featured: false,
  },
]

export default function OfferManagement() {
  const [offers, setOffers] = useState(mockOffers)
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentOffer, setCurrentOffer] = useState<any>(null)

  // Filter offers based on search term
  const filteredOffers = offers.filter(
    (offer) =>
      offer.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      offer.store.toLowerCase().includes(searchTerm.toLowerCase()) ||
      offer.category.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleAddOffer = () => {
    setCurrentOffer({
      id: String(Date.now()),
      title: "",
      description: "",
      store: "",
      category: "",
      discountType: "percentage",
      discountValue: 0,
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      isActive: true,
      featured: false,
    })
    setIsDialogOpen(true)
  }

  const handleEditOffer = (offer: any) => {
    setCurrentOffer({ ...offer })
    setIsDialogOpen(true)
  }

  const handleDeleteOffer = (id: string) => {
    setOffers(offers.filter((offer) => offer.id !== id))
  }

  const handleSaveOffer = (e: React.FormEvent) => {
    e.preventDefault()
    if (offers.some((offer) => offer.id === currentOffer.id)) {
      setOffers(offers.map((offer) => (offer.id === currentOffer.id ? currentOffer : offer)))
    } else {
      setOffers([...offers, currentOffer])
    }
    setIsDialogOpen(false)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setCurrentOffer({ ...currentOffer, [name]: value })
  }

  const handleSelectChange = (name: string, value: string) => {
    setCurrentOffer({ ...currentOffer, [name]: value })
  }

  const handleSwitchChange = (name: string, checked: boolean) => {
    setCurrentOffer({ ...currentOffer, [name]: checked })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search offers..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button onClick={handleAddOffer}>
          <Plus className="mr-2 h-4 w-4" /> Add New Offer
        </Button>
      </div>

      <div className="rounded-md border">
        <div className="grid grid-cols-12 p-4 bg-muted font-medium">
          <div className="col-span-4">Offer</div>
          <div className="col-span-2">Store</div>
          <div className="col-span-2">Dates</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        {filteredOffers.length === 0 ? (
          <div className="p-4 text-center text-muted-foreground">No offers found</div>
        ) : (
          filteredOffers.map((offer, index) => (
            <div key={offer.id}>
              {index > 0 && <Separator />}
              <div className="grid grid-cols-12 p-4 items-center">
                <div className="col-span-4">
                  <div className="font-medium">{offer.title}</div>
                  <div className="text-sm text-muted-foreground truncate">{offer.description}</div>
                </div>
                <div className="col-span-2">
                  <div className="text-sm">{offer.store}</div>
                  <div className="text-xs text-muted-foreground">{offer.category}</div>
                </div>
                <div className="col-span-2 text-sm">
                  <div>{new Date(offer.startDate).toLocaleDateString()}</div>
                  <div className="text-muted-foreground">to {new Date(offer.endDate).toLocaleDateString()}</div>
                </div>
                <div className="col-span-2">
                  <Badge variant={offer.isActive ? "default" : "outline"}>
                    {offer.isActive ? "Active" : "Inactive"}
                  </Badge>
                  {offer.featured && (
                    <Badge variant="secondary" className="ml-2">
                      Featured
                    </Badge>
                  )}
                </div>
                <div className="col-span-2 flex justify-end gap-2">
                  <Button variant="ghost" size="icon" onClick={() => handleEditOffer(offer)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDeleteOffer(offer.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{currentOffer?.id ? "Edit Offer" : "Add New Offer"}</DialogTitle>
            <DialogDescription>Fill in the details for this offer. Click save when you're done.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveOffer} className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Offer Title</Label>
                <Input
                  id="title"
                  name="title"
                  value={currentOffer?.title || ""}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={currentOffer?.description || ""}
                  onChange={handleInputChange}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="store">Store</Label>
                  <Input
                    id="store"
                    name="store"
                    value={currentOffer?.store || ""}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Input
                    id="category"
                    name="category"
                    value={currentOffer?.category || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="discountType">Discount Type</Label>
                  <Select
                    value={currentOffer?.discountType || "percentage"}
                    onValueChange={(value) => handleSelectChange("discountType", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select discount type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage</SelectItem>
                      <SelectItem value="fixed">Fixed Amount</SelectItem>
                      <SelectItem value="bogo">Buy One Get One</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="discountValue">
                    {currentOffer?.discountType === "percentage"
                      ? "Percentage (%)"
                      : currentOffer?.discountType === "fixed"
                        ? "Amount ($)"
                        : "Discount (%)"}
                  </Label>
                  <Input
                    id="discountValue"
                    name="discountValue"
                    type="number"
                    value={currentOffer?.discountValue || 0}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    id="startDate"
                    name="startDate"
                    type="date"
                    value={currentOffer?.startDate || ""}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date</Label>
                  <Input
                    id="endDate"
                    name="endDate"
                    type="date"
                    value={currentOffer?.endDate || ""}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="flex items-center space-x-8">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="isActive"
                    checked={currentOffer?.isActive || false}
                    onCheckedChange={(checked) => handleSwitchChange("isActive", checked)}
                  />
                  <Label htmlFor="isActive">Active</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="featured"
                    checked={currentOffer?.featured || false}
                    onCheckedChange={(checked) => handleSwitchChange("featured", checked)}
                  />
                  <Label htmlFor="featured">Featured</Label>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Offer</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
