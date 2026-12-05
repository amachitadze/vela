import type React from "react"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, BarChart3, Globe, PieChart, ShoppingBag, TrendingUp, Users } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Partner Program - Vela",
  description: "Join the Vela Partner Program and grow your business with price intelligence and customer insights",
}

export default function PartnerProgramPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      {/* Hero Section */}
      <section className="relative mb-16 overflow-hidden rounded-3xl bg-gradient-to-br from-green-900 via-green-800 to-green-600 px-6 py-14 text-center text-white shadow-card sm:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-yellow-300/20 blur-3xl" />
        <h1 className="relative mx-auto mb-6 max-w-3xl text-4xl font-bold tracking-tight md:text-5xl">Grow Your Business with the Vela Partner Program</h1>
        <p className="relative mx-auto mb-8 max-w-3xl text-lg text-green-50 sm:text-xl">
          Join thousands of businesses leveraging price intelligence and customer insights to increase sales and build
          customer loyalty.
        </p>
        <Link href="/partner-register" className="relative inline-block">
          <Button size="lg" className="gap-2 bg-white text-green-800 hover:bg-green-50">
            Join Now <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </section>

      {/* Benefits Section */}
      <section className="mb-20">
        <h2 className="text-3xl font-bold text-center mb-12">Why Partner With Us</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <BenefitCard
            icon={<TrendingUp className="h-10 w-10 text-primary" />}
            title="Price Intelligence"
            description="Access real-time pricing data across markets to optimize your pricing strategy and stay competitive."
          />
          <BenefitCard
            icon={<Users className="h-10 w-10 text-primary" />}
            title="Audience Reach"
            description="Connect with over 500,000 active shoppers looking for the best deals on products like yours."
          />
          <BenefitCard
            icon={<BarChart3 className="h-10 w-10 text-primary" />}
            title="Advanced Analytics"
            description="Gain valuable insights into consumer behavior, preferences, and purchasing patterns."
          />
        </div>
      </section>

      {/* How It Works Section */}
      <section className="mb-20 bg-green-50 py-16 px-4 rounded-3xl">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-5xl mx-auto">
          <StepCard number={1} title="Register" description="Complete our simple partner registration process." />
          <StepCard number={2} title="Connect" description="Integrate your product catalog with our platform." />
          <StepCard number={3} title="Promote" description="Create targeted promotions and special offers." />
          <StepCard number={4} title="Grow" description="Analyze performance and scale your business." />
        </div>
      </section>

      {/* Features Section */}
      <section className="mb-20">
        <h2 className="text-3xl font-bold text-center mb-12">Partner Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <FeatureCard
            icon={<Globe className="h-8 w-8 text-primary" />}
            title="Market Visibility"
            description="Get your products in front of thousands of price-conscious shoppers every day."
          />
          <FeatureCard
            icon={<ShoppingBag className="h-8 w-8 text-primary" />}
            title="Promotional Tools"
            description="Create and manage special offers, discounts, and loyalty programs."
          />
          <FeatureCard
            icon={<PieChart className="h-8 w-8 text-primary" />}
            title="Competitor Insights"
            description="Monitor competitor pricing and promotional strategies in real-time."
          />
          <FeatureCard
            icon={<BarChart3 className="h-8 w-8 text-primary" />}
            title="Performance Dashboard"
            description="Track your success with detailed analytics and customizable reports."
          />
        </div>
      </section>

      {/* Testimonial Section */}
      <section className="mb-20 bg-green-50 py-16 px-4 rounded-3xl">
        <h2 className="text-3xl font-bold text-center mb-12">Partner Success Stories</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <TestimonialCard
            quote="Joining the Vela Partner Program increased our online visibility by 40% and helped us optimize our pricing strategy."
            author="Maria Rodriguez"
            company="Fresh Market"
            image="/placeholder.svg?height=80&width=80"
          />
          <TestimonialCard
            quote="The analytics tools provided valuable insights that helped us better understand our customers and increase our conversion rate."
            author="Carlos Mendez"
            company="Organic Foods"
            image="/placeholder.svg?height=80&width=80"
          />
        </div>
      </section>

      {/* CTA Section */}
      <section className="text-center py-16 px-4 bg-primary text-primary-foreground rounded-xl">
        <h2 className="text-3xl font-bold mb-6">Ready to Grow Your Business?</h2>
        <p className="text-xl max-w-2xl mx-auto mb-8">
          Join the Vela Partner Program today and start leveraging our platform to increase your sales and customer
          loyalty.
        </p>
        <Link href="/partner-register">
          <Button size="lg" variant="secondary" className="gap-2">
            Join Now <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </section>
    </div>
  )
}

function BenefitCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <Card className="text-center">
      <CardHeader>
        <div className="flex justify-center mb-4">{icon}</div>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription className="text-base">{description}</CardDescription>
      </CardContent>
    </Card>
  )
}

function StepCard({ number, title, description }: { number: number; title: string; description: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold mb-4">
        {number}
      </div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4">
          {icon}
          <CardTitle>{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <CardDescription className="text-base">{description}</CardDescription>
      </CardContent>
    </Card>
  )
}

function TestimonialCard({
  quote,
  author,
  company,
  image,
}: {
  quote: string
  author: string
  company: string
  image: string
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 relative w-16 h-16 rounded-full overflow-hidden">
            <Image src={image || "/placeholder.svg"} alt={author} fill className="object-cover" />
          </div>
          <p className="italic mb-4">"{quote}"</p>
          <p className="font-semibold">{author}</p>
          <p className="text-sm text-muted-foreground">{company}</p>
        </div>
      </CardContent>
    </Card>
  )
}
