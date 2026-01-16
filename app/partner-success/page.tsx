import Link from "next/link"
import { ArrowRight, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export default function PartnerSuccessPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-md mx-auto text-center">
        <Card>
          <CardHeader>
            <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <CheckCircle className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Registration Successful!</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4">
              Thank you for registering your business with Wisely. Your application has been received and is now pending
              approval.
            </p>
            <div className="rounded-lg bg-muted p-4 text-left mb-4">
              <h3 className="font-medium mb-2">What happens next?</h3>
              <ol className="list-decimal list-inside space-y-1 text-sm">
                <li>Our team will review your application (1-2 business days)</li>
                <li>You'll receive an email confirmation when approved</li>
                <li>You can then log in to your business dashboard</li>
                <li>Start adding products and managing your store</li>
              </ol>
            </div>
            <p className="text-sm text-muted-foreground">
              If you have any questions, please contact our support team at{" "}
              <span className="text-primary">support@wisely.com</span>
            </p>
          </CardContent>
          <CardFooter className="flex flex-col gap-2">
            <Link href="/login" className="w-full">
              <Button className="w-full">
                Go to Login
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/" className="w-full">
              <Button variant="outline" className="w-full">
                Return to Home
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
