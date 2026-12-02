"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { ArrowLeft, Plus, CreditCard, Trash2, Edit, Scan, Save, X, ArrowDown } from "lucide-react"
import JsBarcode from "jsbarcode"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import { useAuthStore } from "@/lib/auth-store"
import { useAuthHydrated } from "@/hooks/use-auth-hydrated"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BarcodeScanner } from "@/components/barcode-scanner"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

// Mock data for stores
const stores = [
  { id: "mercadona", name: "Mercadona", logo: "/placeholder.svg?height=40&width=40" },
  { id: "lidl", name: "Lidl", logo: "/placeholder.svg?height=40&width=40" },
  { id: "carrefour", name: "Carrefour", logo: "/placeholder.svg?height=40&width=40" },
  { id: "aldi", name: "Aldi", logo: "/placeholder.svg?height=40&width=40" },
  { id: "dia", name: "Dia", logo: "/placeholder.svg?height=40&width=40" },
  { id: "eroski", name: "Eroski", logo: "/placeholder.svg?height=40&width=40" },
  { id: "alcampo", name: "Alcampo", logo: "/placeholder.svg?height=40&width=40" },
  { id: "elcorteingles", name: "El Corte Inglés", logo: "/placeholder.svg?height=40&width=40" },
]

// Interface for loyalty card
interface LoyaltyCard {
  id: string
  storeId: string
  cardNumber: string
  dateAdded: string
}

export default function LoyaltyCardsPage() {
  const [loyaltyCards, setLoyaltyCards] = useState<LoyaltyCard[]>([])
  const [isAddCardOpen, setIsAddCardOpen] = useState(false)
  const [isEditCardOpen, setIsEditCardOpen] = useState(false)
  const [isScannerOpen, setIsScannerOpen] = useState(false)
  const [currentCard, setCurrentCard] = useState<LoyaltyCard | null>(null)
  const [newCard, setNewCard] = useState({
    storeId: "",
    cardNumber: "",
  })
  const [fullscreenCard, setFullscreenCard] = useState<LoyaltyCard | null>(null)

  const { toast } = useToast()
  const { user, isAuthenticated } = useAuthStore()
  const hydrated = useAuthHydrated()
  const router = useRouter()

  // Redirect to login if not authenticated (once auth state is restored)
  useEffect(() => {
    if (!hydrated) return
    if (!isAuthenticated) {
      router.push("/login")
    } else {
      // Cards are stored on the account (server), so they show on every device
      fetch("/api/me/state")
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((d) => setLoyaltyCards(Array.isArray(d.state?.loyaltyCards) ? d.state.loyaltyCards : []))
        .catch(() =>
          // Offline demo fallback
          setLoyaltyCards([
            { id: "1", storeId: "mercadona", cardNumber: "1234 5678 9012 3456", dateAdded: "2023-10-15" },
            { id: "2", storeId: "lidl", cardNumber: "8765 4321 0987 6543", dateAdded: "2023-11-02" },
          ]),
        )
    }
  }, [hydrated, isAuthenticated, router])

  // Update the list and save it to the account
  const saveCards = (next: LoyaltyCard[]) => {
    setLoyaltyCards(next)
    fetch("/api/me/state", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ loyaltyCards: next }),
    }).catch(() => {})
  }

  // Don't render anything if not authenticated
  if (!isAuthenticated || !user) {
    return null
  }

  const handleAddCard = () => {
    if (!newCard.storeId || !newCard.cardNumber) {
      toast({
        title: "Missing information",
        description: "Please select a store and enter a card number.",
        variant: "destructive",
      })
      return
    }

    const card: LoyaltyCard = {
      id: Date.now().toString(),
      storeId: newCard.storeId,
      cardNumber: newCard.cardNumber,
      dateAdded: new Date().toISOString().split("T")[0],
    }

    saveCards([...loyaltyCards, card])
    setNewCard({ storeId: "", cardNumber: "" })
    setIsAddCardOpen(false)

    toast({
      title: "Card added",
      description: "Your loyalty card has been added successfully.",
    })
  }

  const handleEditCard = () => {
    if (!currentCard) return

    const updatedCards = loyaltyCards.map((card) => (card.id === currentCard.id ? currentCard : card))

    saveCards(updatedCards)
    setCurrentCard(null)
    setIsEditCardOpen(false)

    toast({
      title: "Card updated",
      description: "Your loyalty card has been updated successfully.",
    })
  }

  const handleDeleteCard = (id: string) => {
    saveCards(loyaltyCards.filter((card) => card.id !== id))

    toast({
      title: "Card deleted",
      description: "Your loyalty card has been deleted.",
    })
  }

  const handleBarcodeDetected = (barcode: string) => {
    if (isAddCardOpen) {
      setNewCard({ ...newCard, cardNumber: barcode })
    } else if (isEditCardOpen && currentCard) {
      setCurrentCard({ ...currentCard, cardNumber: barcode })
    }
    setIsScannerOpen(false)
  }

  const getStoreName = (storeId: string) => {
    const store = stores.find((s) => s.id === storeId)
    return store ? store.name : "Unknown Store"
  }

  const getStoreLogo = (storeId: string) => {
    const store = stores.find((s) => s.id === storeId)
    return store ? store.logo : "/placeholder.svg?height=40&width=40"
  }

  // Mask card number for display (show only last 4 digits)
  const maskCardNumber = (cardNumber: string) => {
    const cleanNumber = cardNumber.replace(/\s/g, "")
    const lastFour = cleanNumber.slice(-4)
    return `•••• •••• •••• ${lastFour}`
  }

  const generateBarcodeSvg = (cardNumber: string) => {
    if (typeof document !== "undefined") {
      const canvas = document.createElement("canvas")
      JsBarcode(canvas, cardNumber, {
        format: "CODE128",
        lineColor: "#000",
        width: 2,
        height: 100,
        displayValue: false,
      })
      return canvas.toDataURL("image/png")
    }
    return ""
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to home
      </Link>

      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">My Loyalty Cards</h1>
          <Button onClick={() => setIsAddCardOpen(true)} className="bg-green-600 hover:bg-green-700">
            <Plus className="mr-2 h-4 w-4" />
            Add Loyalty Card
          </Button>
        </div>

        {loyaltyCards.length === 0 ? (
          <Card className="text-center p-8">
            <CardContent className="pt-6">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <CreditCard className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">No loyalty cards yet</h3>
              <p className="text-muted-foreground mb-4">
                Add your store loyalty cards to access special discounts and offers.
              </p>
              <Button onClick={() => setIsAddCardOpen(true)} className="bg-green-600 hover:bg-green-700">
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Card
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {loyaltyCards.map((card) => (
              <Card key={card.id} className="overflow-hidden">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="relative h-10 w-10 mr-3">
                        <Image
                          src={getStoreLogo(card.storeId) || "/placeholder.svg"}
                          alt={getStoreName(card.storeId)}
                          fill
                          className="object-contain"
                        />
                      </div>
                      <CardTitle>{getStoreName(card.storeId)}</CardTitle>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 15 15"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4"
                          >
                            <path
                              d="M3.625 7.5C3.625 8.12132 3.12132 8.625 2.5 8.625C1.87868 8.625 1.375 8.12132 1.375 7.5C1.375 6.87868 1.87868 6.375 2.5 6.375C3.12132 6.375 3.625 6.87868 3.625 7.5ZM8.625 7.5C8.625 8.12132 8.12132 8.625 7.5 8.625C6.87868 8.625 6.375 8.12132 6.375 7.5C6.375 6.87868 6.87868 6.375 7.5 6.375C8.12132 6.375 8.625 6.87868 8.625 7.5ZM13.625 7.5C13.625 8.12132 13.1213 8.625 12.5 8.625C11.8787 8.625 11.375 8.12132 11.375 7.5C11.375 6.87868 11.8787 6.375 12.5 6.375C13.1213 6.375 13.625 6.87868 13.625 7.5Z"
                              fill="currentColor"
                              fillRule="evenodd"
                              clipRule="evenodd"
                            ></path>
                          </svg>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => {
                            setCurrentCard(card)
                            setIsEditCardOpen(true)
                          }}
                        >
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-500" onClick={() => handleDeleteCard(card.id)}>
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col space-y-4">
                    <div className="flex items-center">
                      <CreditCard className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span className="font-mono">{maskCardNumber(card.cardNumber)}</span>
                    </div>
                    <div className="mt-2">
                      <div className="bg-white p-2 rounded border">
                        <img
                          src={generateBarcodeSvg(card.cardNumber) || "/placeholder.svg"}
                          alt="Barcode"
                          className="w-full h-16 object-contain cursor-pointer"
                          onClick={() => setFullscreenCard(card)}
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
                {/* Card footer removed as requested */}
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Add Card Dialog */}
      <Dialog open={isAddCardOpen} onOpenChange={setIsAddCardOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Loyalty Card</DialogTitle>
            <DialogDescription>Add your store loyalty card to access special discounts and offers.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="store">Store</Label>
              <Select value={newCard.storeId} onValueChange={(value) => setNewCard({ ...newCard, storeId: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a store" />
                </SelectTrigger>
                <SelectContent>
                  {stores.map((store) => (
                    <SelectItem key={store.id} value={store.id}>
                      <div className="flex items-center">
                        <div className="relative h-5 w-5 mr-2">
                          <Image
                            src={store.logo || "/placeholder.svg"}
                            alt={store.name}
                            fill
                            className="object-contain"
                          />
                        </div>
                        {store.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="cardNumber">Card Number</Label>
              <div className="flex space-x-2">
                <Input
                  id="cardNumber"
                  value={newCard.cardNumber}
                  onChange={(e) => setNewCard({ ...newCard, cardNumber: e.target.value })}
                  placeholder="Enter card number"
                  className="flex-1"
                />
                <Button type="button" variant="outline" size="icon" onClick={() => setIsScannerOpen(true)}>
                  <Scan className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddCardOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddCard} className="bg-green-600 hover:bg-green-700">
              <Save className="mr-2 h-4 w-4" />
              Save Card
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Card Dialog */}
      <Dialog open={isEditCardOpen} onOpenChange={setIsEditCardOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Loyalty Card</DialogTitle>
            <DialogDescription>Update your loyalty card information.</DialogDescription>
          </DialogHeader>
          {currentCard && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-store">Store</Label>
                <Select
                  value={currentCard.storeId}
                  onValueChange={(value) => setCurrentCard({ ...currentCard, storeId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a store" />
                  </SelectTrigger>
                  <SelectContent>
                    {stores.map((store) => (
                      <SelectItem key={store.id} value={store.id}>
                        <div className="flex items-center">
                          <div className="relative h-5 w-5 mr-2">
                            <Image
                              src={store.logo || "/placeholder.svg"}
                              alt={store.name}
                              fill
                              className="object-contain"
                            />
                          </div>
                          {store.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-cardNumber">Card Number</Label>
                <div className="flex space-x-2">
                  <Input
                    id="edit-cardNumber"
                    value={currentCard.cardNumber}
                    onChange={(e) => setCurrentCard({ ...currentCard, cardNumber: e.target.value })}
                    placeholder="Enter card number"
                    className="flex-1"
                  />
                  <Button type="button" variant="outline" size="icon" onClick={() => setIsScannerOpen(true)}>
                    <Scan className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditCardOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditCard} className="bg-green-600 hover:bg-green-700">
              <Save className="mr-2 h-4 w-4" />
              Update Card
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Barcode Scanner Dialog */}
      <Dialog open={isScannerOpen} onOpenChange={setIsScannerOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Scan Loyalty Card</DialogTitle>
            <DialogDescription>Position the barcode in the center of the camera view.</DialogDescription>
          </DialogHeader>
          <div className="aspect-video relative overflow-hidden rounded-md">
            <BarcodeScanner onDetected={handleBarcodeDetected} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsScannerOpen(false)}>
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Fullscreen Barcode Modal */}
      {fullscreenCard && (
        <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center">
          <div className="text-white text-center mb-6">
            <h2 className="text-xl font-bold mb-2">{getStoreName(fullscreenCard.storeId)}</h2>
            <p className="font-mono">{fullscreenCard.cardNumber}</p>
          </div>

          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <img
              src={generateBarcodeSvg(fullscreenCard.cardNumber) || "/placeholder.svg"}
              alt="Barcode"
              className="w-full h-48 object-contain"
            />
          </div>

          <p className="text-white text-sm mt-4 text-center px-4">Show this barcode at checkout in-store</p>

          <Button
            variant="outline"
            className="mt-8 text-white border-white hover:bg-white hover:text-black"
            onClick={() => setFullscreenCard(null)}
          >
            <ArrowDown className="mr-2 h-4 w-4" />
            Close
          </Button>
        </div>
      )}
    </div>
  )
}
