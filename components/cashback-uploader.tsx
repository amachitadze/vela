"use client"

import type React from "react"

import { useState } from "react"
import { Upload, X, FileText, Check } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { toast } from "@/hooks/use-toast"

interface Offer {
  id: string
  title: string
  value_amount: number
}

interface CashbackUploaderProps {
  offers: Offer[]
}

export function CashbackUploader({ offers }: CashbackUploaderProps) {
  const [selectedOffer, setSelectedOffer] = useState<string>("")
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      // Check file type
      const validTypes = ["image/jpeg", "image/png", "application/pdf"]
      if (!validTypes.includes(selectedFile.type)) {
        toast({
          title: "Invalid file type",
          description: "Please upload a JPG, PNG, or PDF file.",
          variant: "destructive",
        })
        return
      }

      // Check file size (5MB max)
      if (selectedFile.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please upload a file smaller than 5MB.",
          variant: "destructive",
        })
        return
      }

      setFile(selectedFile)
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const droppedFile = e.dataTransfer.files?.[0]
    if (droppedFile) {
      // Check file type
      const validTypes = ["image/jpeg", "image/png", "application/pdf"]
      if (!validTypes.includes(droppedFile.type)) {
        toast({
          title: "Invalid file type",
          description: "Please upload a JPG, PNG, or PDF file.",
          variant: "destructive",
        })
        return
      }

      // Check file size (5MB max)
      if (droppedFile.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please upload a file smaller than 5MB.",
          variant: "destructive",
        })
        return
      }

      setFile(droppedFile)
    }
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
  }

  const handleRemoveFile = () => {
    setFile(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedOffer) {
      toast({
        title: "Please select an offer",
        description: "You must select a cashback offer to continue.",
        variant: "destructive",
      })
      return
    }

    if (!file) {
      toast({
        title: "Please upload a receipt",
        description: "You must upload a receipt to claim cashback.",
        variant: "destructive",
      })
      return
    }

    setIsUploading(true)

    // Simulate API call
    setTimeout(() => {
      setIsUploading(false)
      setIsSuccess(true)
      toast({
        title: "Receipt uploaded successfully!",
        description: "We'll review your receipt and process your cashback soon.",
      })

      // Reset form after 2 seconds
      setTimeout(() => {
        setFile(null)
        setSelectedOffer("")
        setIsSuccess(false)
      }, 2000)
    }, 1500)
  }

  const selectedOfferDetails = offers.find((offer) => offer.id === selectedOffer)

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="font-heading">Upload Receipt for Cashback</CardTitle>
        <CardDescription>Upload your receipt to claim cashback on eligible purchases</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="offer">Select Cashback Offer</Label>
              <Select value={selectedOffer} onValueChange={setSelectedOffer}>
                <SelectTrigger id="offer">
                  <SelectValue placeholder="Select an offer" />
                </SelectTrigger>
                <SelectContent>
                  {offers.map((offer) => (
                    <SelectItem key={offer.id} value={offer.id}>
                      {offer.title} - €{offer.value_amount.toFixed(2)} Cashback
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Upload Receipt</Label>
              <div
                className={`border-2 border-dashed rounded-lg p-6 ${
                  file ? "border-primary bg-primary/5" : "border-muted-foreground/25"
                } transition-colors`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
              >
                {file ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="bg-primary/10 p-2 rounded-full">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{file.name}</p>
                        <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    </div>
                    <Button type="button" variant="ghost" size="sm" onClick={handleRemoveFile}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="text-center cursor-pointer">
                    <input
                      type="file"
                      id="receipt"
                      className="hidden"
                      accept=".jpg,.jpeg,.png,.pdf"
                      onChange={handleFileChange}
                    />
                    <label htmlFor="receipt" className="cursor-pointer">
                      <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm font-medium">Click to upload or drag and drop</p>
                      <p className="text-xs text-muted-foreground mt-1">JPG, PNG or PDF (max. 5MB)</p>
                    </label>
                  </div>
                )}
              </div>
            </div>

            {selectedOfferDetails && (
              <div className="bg-primary/10 p-4 rounded-lg">
                <h4 className="font-medium mb-1">Cashback Summary</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  You'll receive €{selectedOfferDetails.value_amount.toFixed(2)} cashback for{" "}
                  {selectedOfferDetails.title}
                </p>
                <p className="text-xs text-muted-foreground">*Receipt will be reviewed within 48 hours</p>
              </div>
            )}
          </div>
        </form>
      </CardContent>

      <CardFooter>
        <Button
          className="w-full"
          onClick={handleSubmit}
          disabled={!selectedOffer || !file || isUploading || isSuccess}
        >
          {isUploading ? (
            <>
              <div className="animate-spin mr-2 h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
              Uploading...
            </>
          ) : isSuccess ? (
            <>
              <Check className="mr-2 h-4 w-4" />
              Receipt Submitted!
            </>
          ) : (
            "Submit Receipt for Cashback"
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}
