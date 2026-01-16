"use client"

import { useState } from "react"
import Image from "next/image"
import { Calendar, Tag, Percent, Store, Copy, Check, Upload } from "lucide-react"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { toast } from "@/hooks/use-toast"

interface OfferProps {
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

export function OfferCard({ offer }: { offer: OfferProps }) {
  const [copied, setCopied] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)

  // Format the expiry date
  const expiryDate = new Date(offer.end_date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })

  // Format the value display
  const valueDisplay =
    offer.value_type === "percentage" ? `${offer.value_amount}% Off` : `€${offer.value_amount.toFixed(2)} Cashback`

  // Handle coupon code copy
  const handleCopy = () => {
    if (offer.coupon_code) {
      navigator.clipboard.writeText(offer.coupon_code)
      setCopied(true)
      toast({
        title: "Coupon code copied!",
        description: `${offer.coupon_code} has been copied to your clipboard.`,
      })
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <Card className="overflow-hidden transition-all hover:shadow-md">
      <div className="relative h-48 bg-neutral-100">
        <Image src={offer.image || "/placeholder.svg"} alt={offer.title} fill className="object-contain p-4" />
        <Badge
          className={`absolute top-2 right-2 ${
            offer.type === "cashback" ? "bg-primary text-white" : "bg-accent text-black"
          }`}
        >
          {offer.type === "cashback" ? <Tag className="h-3 w-3 mr-1" /> : <Percent className="h-3 w-3 mr-1" />}
          {offer.type === "cashback" ? "Cashback" : "Coupon"}
        </Badge>
      </div>

      <CardContent className="p-4">
        <div className="mb-2">
          <p className="text-sm text-muted-foreground">{offer.brand}</p>
          <h3 className="font-bold text-lg line-clamp-1">{offer.title}</h3>
        </div>

        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{offer.description}</p>

        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center text-sm">
            <Store className="h-4 w-4 mr-1 text-muted-foreground" />
            <span className="text-muted-foreground">{offer.store}</span>
          </div>
          <div className="flex items-center text-sm">
            <Calendar className="h-4 w-4 mr-1 text-muted-foreground" />
            <span className="text-muted-foreground">Expires: {expiryDate}</span>
          </div>
        </div>

        <div className="bg-primary/10 rounded-md p-2 text-center mb-2">
          <span className="font-bold text-primary text-lg">{valueDisplay}</span>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        {offer.type === "coupon" ? (
          <Button className="w-full" onClick={handleCopy}>
            {copied ? (
              <>
                <Check className="mr-2 h-4 w-4" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="mr-2 h-4 w-4" />
                Use Coupon
              </>
            )}
          </Button>
        ) : (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="w-full">
                <Upload className="mr-2 h-4 w-4" />
                Upload Receipt
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Upload Receipt for Cashback</DialogTitle>
              </DialogHeader>
              <div className="py-4">
                <p className="mb-4">
                  Upload your receipt for <strong>{offer.title}</strong> to claim your €{offer.value_amount.toFixed(2)}{" "}
                  cashback.
                </p>
                <div className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-neutral-50 transition-colors">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Click to upload or drag and drop
                    <br />
                    JPG, PNG or PDF (max. 5MB)
                  </p>
                </div>
                <div className="mt-4 flex justify-end">
                  <Button onClick={() => setDialogOpen(false)}>Submit Receipt</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </CardFooter>
    </Card>
  )
}
