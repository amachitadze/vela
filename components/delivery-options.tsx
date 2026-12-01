"use client"

import { useRouter } from "next/navigation"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Truck, ShoppingBag, MapPin, Save, User, Phone, Clock, Building } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"
import { useToast } from "@/components/ui/use-toast"
import { useAppStore, type ShoppingListItem } from "@/lib/store"

interface DeliveryOptionsProps {
  onDeliveryMethodChange?: (method: string) => void
  onStoreChange?: (store: string) => void
}

export default function DeliveryOptions({ onDeliveryMethodChange, onStoreChange }: DeliveryOptionsProps) {
  const [deliveryMethod, setDeliveryMethod] = useState("self-purchase")
  const [selectedStore, setSelectedStore] = useState("mixed")
  const [useDeliveryService, setUseDeliveryService] = useState(false)
  const [selfPurchaseItems, setSelfPurchaseItems] = useState<Record<string, boolean>>({})
  const [deliveryService, setDeliveryService] = useState("standard")
  const { shoppingList, saveShoppingList } = useAppStore()
  const router = useRouter()
  const { toast } = useToast()

  // Initialize the self-purchase items state
  useEffect(() => {
    const initialState: Record<string, boolean> = {}
    shoppingList.forEach((item) => {
      initialState[item.id] = false
    })
    setSelfPurchaseItems(initialState)
  }, [shoppingList])

  // Handle delivery method change
  const handleDeliveryMethodChange = (method: string) => {
    setDeliveryMethod(method)
    if (onDeliveryMethodChange) {
      onDeliveryMethodChange(method)
    }

    // Reset delivery service toggle when changing methods
    if (method !== "store-pickup") {
      setUseDeliveryService(false)
    }
  }

  // Handle store change
  const handleStoreChange = (store: string) => {
    setSelectedStore(store)
    if (onStoreChange) {
      onStoreChange(store)
    }

    // If store pickup is selected and mixed selection is chosen, switch to a specific store
    if (deliveryMethod === "store-pickup" && store === "mixed") {
      // Find the first available store
      const firstStore = stores[0]?.id || "mercadona"
      setSelectedStore(firstStore)
      if (onStoreChange) {
        onStoreChange(firstStore)
      }
    }
  }

  // Calculate store totals
  const calculateStoreTotals = () => {
    const stores = {
      mercadona: { store: "Mercadona", total: 16.47, items: 3 },
      lidl: { store: "Lidl", total: 17.47, items: 3 },
      carrefour: { store: "Carrefour", total: 17.49, items: 3 },
    }

    const mixedTotal = 15.99
    const mixedItems = 3

    return {
      mixed: { store: "Mixed Selection", total: mixedTotal, items: mixedItems },
      stores: Object.entries(stores)
        .map(([id, data]) => ({
          id,
          store: data.store,
          total: data.total,
          items: data.items,
        }))
        .sort((a, b) => a.total - b.total),
    }
  }

  const { mixed, stores } = calculateStoreTotals()

  const getItemStore = (item: ShoppingListItem) => {
    if (selectedStore === "mixed") {
      // Find the store with the lowest price
      const lowestPrice = Math.min(...item.prices.map((p) => p.price))
      return item.prices.find((p) => p.price === lowestPrice)?.store || item.selectedStore
    }
    return selectedStore
  }

  // Get the price for an item based on selection
  const getItemPrice = (item: ShoppingListItem) => {
    if (selectedStore === "mixed") {
      // Find the lowest price
      return Math.min(...item.prices.map((p) => p.price))
    }
    return item.prices.find((p) => p.store === selectedStore)?.price || 0
  }

  const handleTogglePurchased = (itemId: string) => {
    setSelfPurchaseItems((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }))
  }

  const handleSaveShoppingList = () => {
    const listName = `Shopping List - ${new Date().toLocaleDateString()}`

    // Create a new list with purchased status
    const itemsWithPurchaseStatus = shoppingList.map((item) => ({
      ...item,
      purchased: selfPurchaseItems[item.id] || false,
      // Update the selectedStore based on the current selection
      selectedStore: getItemStore(item),
    }))

    saveShoppingList(listName, itemsWithPurchaseStatus, true)

    toast({
      title: "Shopping list saved",
      description: "Your shopping list has been saved for self-purchase.",
    })

    router.push("/saved-lists")
  }

  return (
    <div className="space-y-6">
      {/* Delivery Method Selection */}
      <div>
        <h3 className="text-lg font-medium mb-4">Select Delivery Method</h3>
        <RadioGroup value={deliveryMethod} onValueChange={handleDeliveryMethodChange} className="space-y-4">
          <div className="flex items-start space-x-3">
            <RadioGroupItem value="self-purchase" id="self-purchase" />
            <div className="flex flex-col">
              <Label htmlFor="self-purchase" className="font-medium flex items-center">
                <ShoppingBag className="mr-2 h-4 w-4" />
                I'll purchase it myself
              </Label>
              <p className="text-sm text-muted-foreground">
                If the supermarket is close to me and I prefer buying the products myself, I can use this platform
                simply as a smart shopping checklist.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <RadioGroupItem value="store-pickup" id="store-pickup" />
            <div className="flex flex-col">
              <Label htmlFor="store-pickup" className="font-medium flex items-center">
                <MapPin className="mr-2 h-4 w-4" />
                Store Pickup
              </Label>
              <p className="text-sm text-muted-foreground">Pick up your order at the selected store.</p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <RadioGroupItem value="home-delivery" id="home-delivery" />
            <div className="flex flex-col">
              <Label htmlFor="home-delivery" className="font-medium flex items-center">
                <Truck className="mr-2 h-4 w-4" />
                Home Delivery
              </Label>
              <p className="text-sm text-muted-foreground">Get your groceries delivered to your doorstep.</p>
            </div>
          </div>
        </RadioGroup>
      </div>

      {/* Store Selection */}
      <div>
        <h3 className="text-lg font-medium mb-4">Select Store</h3>
        <RadioGroup value={selectedStore} onValueChange={handleStoreChange} className="space-y-3">
          {/* Mixed Selection Option - Only show for self-purchase or home delivery */}
          {deliveryMethod !== "store-pickup" && (
            <div className="flex items-start space-x-3">
              <RadioGroupItem value="mixed" id="store-mixed" />
              <div className="flex flex-1 justify-between items-center">
                <div>
                  <Label htmlFor="store-mixed" className="font-medium">
                    Mixed Selection (შერეულად)
                  </Label>
                  <p className="text-sm text-muted-foreground">Cheapest combination across all supermarkets</p>
                </div>
                <div className="text-right">
                  <div className="font-bold text-green-600">€{mixed.total.toFixed(2)}</div>
                  <div className="text-xs text-muted-foreground">{mixed.items} items</div>
                </div>
              </div>
            </div>
          )}

          {/* Individual Store Options */}
          {stores.map((store) => (
            <div key={store.id} className="flex items-start space-x-3">
              <RadioGroupItem value={store.id} id={`store-${store.id}`} />
              <div className="flex flex-1 justify-between items-center">
                <div>
                  <Label htmlFor={`store-${store.id}`} className="font-medium">
                    {store.store}
                  </Label>
                  <p className="text-sm text-muted-foreground">{store.items} items available</p>
                </div>
                <div className="text-right">
                  <div className="font-bold">€{store.total.toFixed(2)}</div>
                  {store.total > mixed.total && deliveryMethod !== "store-pickup" && (
                    <div className="text-xs text-muted-foreground">+€{(store.total - mixed.total).toFixed(2)}</div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </RadioGroup>
      </div>

      {/* Conditional Content Based on Delivery Method */}
      {deliveryMethod === "self-purchase" ? (
        <div className="mt-8">
          <h3 className="text-lg font-medium mb-4">Shopping Checklist</h3>
          <div className="space-y-4">
            {/* Example shopping list items without checkboxes */}
            <div className="flex items-center p-3 border rounded-md">
              <div className="flex flex-1 items-center">
                <div className="relative h-12 w-12 mr-3">
                  <Image src="/placeholder.svg" alt="Olive Oil" fill className="object-cover rounded-md" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Olive Oil Extra Virgin</div>
                  <div className="text-sm text-muted-foreground">1 × €6.49 from Mercadona</div>
                </div>
                <div className="text-right font-medium">€6.49</div>
              </div>
            </div>

            <div className="flex items-center p-3 border rounded-md">
              <div className="flex flex-1 items-center">
                <div className="relative h-12 w-12 mr-3">
                  <Image src="/placeholder.svg" alt="Fresh Avocados" fill className="object-cover rounded-md" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Fresh Avocados (Pack of 4)</div>
                  <div className="text-sm text-muted-foreground">2 × €3.49 from Lidl</div>
                </div>
                <div className="text-right font-medium">€6.98</div>
              </div>
            </div>

            <div className="flex items-center p-3 border rounded-md">
              <div className="flex flex-1 items-center">
                <div className="relative h-12 w-12 mr-3">
                  <Image src="/placeholder.svg" alt="Serrano Ham" fill className="object-cover rounded-md" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Serrano Ham (100g)</div>
                  <div className="text-sm text-muted-foreground">1 × €5.99 from Carrefour</div>
                </div>
                <div className="text-right font-medium">€5.99</div>
              </div>
            </div>
          </div>

          <div className="flex justify-center mt-6">
            <Button onClick={handleSaveShoppingList} className="bg-green-600 hover:bg-green-700">
              <Save className="h-4 w-4 mr-2" />
              Save and Continue
            </Button>
          </div>
        </div>
      ) : deliveryMethod === "store-pickup" ? (
        <div className="mt-8 space-y-6">
          {/* Store Pickup Toggle for Delivery Service */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="use-delivery-service" className="text-base">
                Use Delivery Service
              </Label>
              <p className="text-sm text-muted-foreground">Collected and delivered by store employee</p>
            </div>
            <Switch id="use-delivery-service" checked={useDeliveryService} onCheckedChange={setUseDeliveryService} />
          </div>

          {useDeliveryService && (
            <>
              {/* Delivery Service Options */}
              <div>
                <h3 className="text-lg font-medium mb-4">Delivery Service</h3>
                <RadioGroup value={deliveryService} onValueChange={setDeliveryService} className="space-y-3">
                  <div className="flex items-center space-x-3 border p-3 rounded-md">
                    <RadioGroupItem value="standard" id="delivery-standard" />
                    <Label htmlFor="delivery-standard" className="flex-1">
                      <div className="font-medium">Standard Delivery</div>
                      <div className="text-sm text-muted-foreground">Delivery within 2-3 hours</div>
                    </Label>
                    <div className="font-medium">€3.99</div>
                  </div>
                  <div className="flex items-center space-x-3 border p-3 rounded-md">
                    <RadioGroupItem value="express" id="delivery-express" />
                    <Label htmlFor="delivery-express" className="flex-1">
                      <div className="font-medium">Express Delivery</div>
                      <div className="text-sm text-muted-foreground">Delivery within 1 hour</div>
                    </Label>
                    <div className="font-medium">€5.99</div>
                  </div>
                  <div className="flex items-center space-x-3 border p-3 rounded-md">
                    <RadioGroupItem value="scheduled" id="delivery-scheduled" />
                    <Label htmlFor="delivery-scheduled" className="flex-1">
                      <div className="font-medium">Scheduled Delivery</div>
                      <div className="text-sm text-muted-foreground">Choose your preferred time slot</div>
                    </Label>
                    <div className="font-medium">€4.99</div>
                  </div>
                </RadioGroup>
              </div>

              {/* Delivery Address */}
              <div>
                <h3 className="text-lg font-medium mb-4">Delivery Address</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="delivery-address">Street Address</Label>
                    <Input type="text" id="delivery-address" placeholder="Your street address" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="delivery-city">City</Label>
                      <Input type="text" id="delivery-city" placeholder="City" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="delivery-postal">Postal Code</Label>
                      <Input type="text" id="delivery-postal" placeholder="Postal code" />
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          <div>
            <h3 className="text-lg font-medium mb-4">Pickup Details</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="pickup-date" className="flex items-center">
                    Pickup Date <span className="text-red-500 ml-1">*</span>
                    <span className="ml-1 text-muted-foreground">
                      <MapPin className="h-3 w-3 inline" />
                    </span>
                  </Label>
                  <Input type="date" id="pickup-date" min={new Date().toISOString().split("T")[0]} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pickup-time" className="flex items-center">
                    Pickup Time <span className="text-red-500 ml-1">*</span>
                    <span className="ml-1 text-muted-foreground">
                      <Clock className="h-3 w-3 inline" />
                    </span>
                  </Label>
                  <Input type="time" id="pickup-time" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="pickup-name" className="flex items-center">
                  Full Name <span className="text-red-500 ml-1">*</span>
                  <span className="ml-1 text-muted-foreground">
                    <User className="h-3 w-3 inline" />
                  </span>
                </Label>
                <Input type="text" id="pickup-name" placeholder="Your full name" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pickup-phone" className="flex items-center">
                  Phone Number <span className="text-red-500 ml-1">*</span>
                  <span className="ml-1 text-muted-foreground">
                    <Phone className="h-3 w-3 inline" />
                  </span>
                </Label>
                <Input type="tel" id="pickup-phone" placeholder="Your phone number" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pickup-notes">Special Instructions (Optional)</Label>
                <Input type="text" id="pickup-notes" placeholder="Any special instructions" />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {/* Home Delivery - Third-party services */}
          <div>
            <h3 className="text-lg font-medium mb-4">Delivery Service</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  id: "glovo",
                  name: "Glovo",
                  logo: "/placeholder.svg?height=60&width=60",
                  fee: 3.99,
                  time: "30-45 min",
                },
                { id: "wolt", name: "Wolt", logo: "/placeholder.svg?height=60&width=60", fee: 3.49, time: "35-50 min" },
                {
                  id: "ubereats",
                  name: "Uber Eats",
                  logo: "/placeholder.svg?height=60&width=60",
                  fee: 4.49,
                  time: "25-40 min",
                },
              ].map((service) => (
                <Card
                  key={service.id}
                  className={cn(
                    "cursor-pointer transition-colors",
                    deliveryService === service.id ? "border-green-500 bg-green-50" : "hover:border-gray-300",
                  )}
                  onClick={() => setDeliveryService(service.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="relative w-12 h-12 rounded-full overflow-hidden bg-gray-100">
                        <Image
                          src={service.logo || "/placeholder.svg"}
                          alt={service.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <h4 className="font-medium">{service.name}</h4>
                        <div className="text-xs text-muted-foreground">
                          <span>Delivery in {service.time}</span>
                          <span> • €{service.fee.toFixed(2)} fee</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Delivery Address */}
          <div>
            <h3 className="text-lg font-medium mb-4">Delivery Address</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="delivery-address" className="flex items-center">
                  Street Address <span className="text-red-500 ml-1">*</span>
                  <span className="ml-1 text-muted-foreground">
                    <MapPin className="h-3 w-3 inline" />
                  </span>
                </Label>
                <Input type="text" id="delivery-address" placeholder="Your street address" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="delivery-city" className="flex items-center">
                    City <span className="text-red-500 ml-1">*</span>
                    <span className="ml-1 text-muted-foreground">
                      <Building className="h-3 w-3 inline" />
                    </span>
                  </Label>
                  <Input type="text" id="delivery-city" placeholder="City" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="delivery-postal" className="flex items-center">
                    Postal Code <span className="text-red-500 ml-1">*</span>
                    <span className="ml-1 text-muted-foreground">
                      <MapPin className="h-3 w-3 inline" />
                    </span>
                  </Label>
                  <Input type="text" id="delivery-postal" placeholder="Postal code" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="delivery-name" className="flex items-center">
                  Full Name <span className="text-red-500 ml-1">*</span>
                  <span className="ml-1 text-muted-foreground">
                    <User className="h-3 w-3 inline" />
                  </span>
                </Label>
                <Input type="text" id="delivery-name" placeholder="Your full name" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="delivery-phone" className="flex items-center">
                  Phone Number <span className="text-red-500 ml-1">*</span>
                  <span className="ml-1 text-muted-foreground">
                    <Phone className="h-3 w-3 inline" />
                  </span>
                </Label>
                <Input type="tel" id="delivery-phone" placeholder="Your phone number" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="delivery-instructions">Delivery Instructions (Optional)</Label>
                <Input type="text" id="delivery-instructions" placeholder="Apartment number, gate code, etc." />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
