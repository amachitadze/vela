import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, Mail, ExternalLink } from "lucide-react"

import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "About Us - Compare Precios",
  description: "Learn more about Compare Precios and our mission",
}

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to home
      </Link>

      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">About Compare Precios</h1>

        <div className="space-y-6">
          <section>
            <h2 className="text-xl font-semibold mb-3">Our Mission</h2>
            <p className="text-muted-foreground">
              Compare Precios helps you save money on your grocery shopping by comparing prices across major Spanish
              supermarkets. Our goal is to provide a simple and efficient way to find the best deals and make informed
              shopping decisions.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">How It Works</h2>
            <p className="text-muted-foreground mb-4">
              We collect and update prices from major supermarkets daily to ensure you have access to the most current
              information. You can search for products, compare prices, create shopping lists, and even arrange delivery
              or pickup.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">For Shoppers</h3>
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                  <li>Compare prices across multiple stores</li>
                  <li>Create and share shopping lists</li>
                  <li>Track price history and get alerts</li>
                  <li>Arrange delivery or store pickup</li>
                </ul>
              </div>
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">Supported Supermarkets</h3>
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                  <li>Mercadona</li>
                  <li>Lidl</li>
                  <li>Carrefour</li>
                  <li>Dia</li>
                  <li>And more...</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="border-t pt-6">
            <h2 className="text-xl font-semibold mb-3">Credits</h2>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="font-medium">
                This idea belongs to <strong>Avtandil Machitadze</strong>.
              </p>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 mt-3">
                <p>For more information, visit:</p>
                <div className="flex gap-4">
                  <Link
                    href="https://bit.ly/av-ma"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-green-600 hover:text-green-700"
                  >
                    bit.ly/av-ma
                    <ExternalLink className="ml-1 h-3 w-3" />
                  </Link>
                  <Link
                    href="mailto:avtandil.ma@gmail.com"
                    className="inline-flex items-center text-green-600 hover:text-green-700"
                  >
                    <Mail className="mr-1 h-4 w-4" />
                    avtandil.ma@gmail.com
                  </Link>
                </div>
              </div>
            </div>
          </section>

          <section className="border-t pt-6">
            <h2 className="text-xl font-semibold mb-3">Contact Us</h2>
            <p className="text-muted-foreground mb-4">
              Have questions, suggestions, or feedback? We'd love to hear from you!
            </p>
            <Button className="bg-green-600 hover:bg-green-700">
              <Mail className="mr-2 h-4 w-4" />
              Contact Us
            </Button>
          </section>
        </div>
      </div>
    </div>
  )
}
