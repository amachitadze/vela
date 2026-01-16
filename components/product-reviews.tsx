"use client"

import { useState } from "react"
import { format } from "date-fns"
import { Star, StarHalf, Send } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"

interface Review {
  id: string
  user: string
  rating: number
  comment: string
  date: string
}

interface ProductReviewsProps {
  productId: string
  initialReviews?: Review[]
}

export default function ProductReviews({ productId, initialReviews = [] }: ProductReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>(initialReviews)
  const [newReview, setNewReview] = useState("")
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const { toast } = useToast()

  const handleSubmitReview = () => {
    if (rating === 0) {
      toast({
        title: "Rating required",
        description: "Please select a rating before submitting your review.",
        variant: "destructive",
      })
      return
    }

    if (!newReview.trim()) {
      toast({
        title: "Review required",
        description: "Please write a review before submitting.",
        variant: "destructive",
      })
      return
    }

    const review: Review = {
      id: `r${Date.now()}`,
      user: "You", // In a real app, this would be the logged-in user's name
      rating,
      comment: newReview,
      date: new Date().toISOString().split("T")[0],
    }

    setReviews([review, ...reviews])
    setNewReview("")
    setRating(0)

    toast({
      title: "Review submitted",
      description: "Thank you for sharing your opinion!",
    })
  }

  const averageRating = reviews.length
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : "0.0"

  return (
    <div className="space-y-6">
      {reviews.length > 0 && (
        <div className="flex items-center gap-4 mb-6">
          <div className="text-4xl font-bold">{averageRating}</div>
          <div>
            <div className="flex">
              {[...Array(5)].map((_, i) => {
                const value = i + 1
                const fullStar = value <= Math.floor(Number(averageRating))
                const halfStar = value === Math.ceil(Number(averageRating)) && !Number.isInteger(Number(averageRating))

                return fullStar ? (
                  <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                ) : halfStar ? (
                  <StarHalf key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                ) : (
                  <Star key={i} className="h-5 w-5 text-gray-300" />
                )
              })}
            </div>
            <div className="text-sm text-muted-foreground">
              Based on {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
            </div>
          </div>
        </div>
      )}

      <div className="border-t pt-6">
        <h3 className="font-medium mb-4">Write a Review</h3>
        <div className="mb-4">
          <div className="flex items-center gap-1 mb-2">
            <div className="text-sm mr-2">Your rating:</div>
            {[...Array(5)].map((_, i) => {
              const value = i + 1
              return (
                <Star
                  key={i}
                  className={`h-6 w-6 cursor-pointer ${
                    (hoverRating || rating) >= value ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                  }`}
                  onMouseEnter={() => setHoverRating(value)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(value)}
                />
              )
            })}
          </div>
          <Textarea
            placeholder="Share your experience with this product..."
            value={newReview}
            onChange={(e) => setNewReview(e.target.value)}
            className="min-h-[100px]"
          />
          <Button onClick={handleSubmitReview} className="mt-2 bg-green-600 hover:bg-green-700">
            <Send className="mr-2 h-4 w-4" />
            Submit Review
          </Button>
        </div>
      </div>

      {reviews.length > 0 ? (
        <div className="space-y-4">
          <h3 className="font-medium">Customer Reviews</h3>
          {reviews.map((review) => (
            <div key={review.id} className="border rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-medium">{review.user}</div>
                  <div className="flex items-center gap-1 my-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
                      />
                    ))}
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">{format(new Date(review.date), "MMM d, yyyy")}</div>
              </div>
              <p className="text-sm mt-2">{review.comment}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6 text-muted-foreground">
          No reviews yet. Be the first to share your experience!
        </div>
      )}
    </div>
  )
}
