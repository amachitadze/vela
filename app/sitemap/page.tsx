import type React from "react"
import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowLeft,
  Home,
  Tag,
  ShoppingCart,
  ShoppingBag,
  User,
  Info,
  MapPin,
  Utensils,
  Store,
  Code,
  Settings,
  CreditCard,
  Smartphone,
  Palette,
} from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Site Map - Vela",
  description: "Navigate through all pages of Vela",
}

interface SiteMapCategory {
  title: string
  icon: React.ReactNode
  links: {
    title: string
    href: string
    description?: string
  }[]
}

export default function SiteMapPage() {
  const siteMapCategories: SiteMapCategory[] = [
    {
      title: "Design",
      icon: <Palette className="h-5 w-5 text-green-600" />,
      links: [
        {
          title: "Design System",
          href: "/design-system",
          description: "Designer workspace: colors, type, components, patterns and rules the whole UI is built from",
        },
      ],
    },
    {
      title: "Main Pages",
      icon: <Home className="h-5 w-5 text-green-600" />,
      links: [
        { title: "Home", href: "/", description: "Main landing page" },
        { title: "Search", href: "/search", description: "Search for products" },
        { title: "Categories", href: "/categories", description: "Browse product categories" },
        { title: "Deals", href: "/deals", description: "View current deals and promotions" },
        { title: "All Deals", href: "/deals/all", description: "Browse all available deals" },
        { title: "Mercadona Deals", href: "/deals/all?store=mercadona", description: "Browse Mercadona deals" },
      ],
    },
    {
      title: "Shopping",
      icon: <ShoppingCart className="h-5 w-5 text-green-600" />,
      links: [
        { title: "Shopping List", href: "/list", description: "Manage your current shopping list" },
        { title: "Create List", href: "/create-list", description: "Create a new shopping list" },
        { title: "Saved Lists", href: "/saved-lists", description: "Access your saved shopping lists" },
        { title: "Share List", href: "/list/share", description: "Share your shopping list with others" },
        { title: "Checkout", href: "/list/checkout", description: "Complete your purchase" },
        { title: "Payment", href: "/list/payment", description: "Process payment for your order" },
      ],
    },
    {
      title: "Products",
      icon: <Tag className="h-5 w-5 text-green-600" />,
      links: [
        { title: "Product Details", href: "/product/1", description: "View product information" },
        { title: "Favorites", href: "/favorites", description: "View your favorite products" },
        { title: "Compare Products", href: "/compare", description: "Compare multiple products" },
        { title: "Barcode Scanner", href: "/scan", description: "Scan product barcodes" },
      ],
    },
    {
      title: "Orders",
      icon: <ShoppingBag className="h-5 w-5 text-green-600" />,
      links: [
        { title: "My Orders", href: "/orders", description: "View your order history" },
        { title: "Order Details", href: "/orders/order-1", description: "View detailed order information" },
        { title: "Track Order", href: "/orders/track", description: "Track your order status" },
      ],
    },
    {
      title: "Supermarkets",
      icon: <MapPin className="h-5 w-5 text-green-600" />,
      links: [
        { title: "Nearby Markets", href: "/markets", description: "Find supermarkets near you" },
        { title: "Mercadona", href: "/supermarket/mercadona", description: "Mercadona products and deals" },
        {
          title: "Mercadona Deals",
          href: "/deals/all?store=mercadona",
          description: "All Mercadona deals and promotions",
        },
        { title: "Lidl", href: "/supermarket/lidl", description: "Lidl products and deals" },
        { title: "Carrefour", href: "/supermarket/carrefour", description: "Carrefour products and deals" },
        { title: "Dia", href: "/supermarket/dia", description: "Dia products and deals" },
      ],
    },
    {
      title: "Culinary Blog",
      icon: <Utensils className="h-5 w-5 text-green-600" />,
      links: [
        { title: "Blog Home", href: "/blog", description: "Discover recipes and cooking tips" },
        { title: "My Fridge", href: "/blog?myfridge=true", description: "Find recipes based on ingredients you have" },
        { title: "Featured Recipes", href: "/blog?tab=featured", description: "Explore featured recipes" },
        { title: "Promoted Recipes", href: "/blog?tab=promoted", description: "Discover promotional recipes" },
        { title: "New Recipe", href: "/blog/new", description: "Create a new recipe" },
        { title: "Recipe Details", href: "/blog/recipes/1", description: "View recipe details" },
        { title: "Saved Recipes", href: "/saved-recipes", description: "View your saved recipes" },
      ],
    },
    {
      title: "About Vela",
      icon: <Store className="h-5 w-5 text-green-600" />,
      links: [
        {
          title: "Platform presentation",
          href: "/platform",
          description: "What Vela is, why it exists, how it works, where sales fit and what it can earn (Spain example)",
        },
      ],
    },
    {
      title: "Partner Program",
      icon: <Store className="h-5 w-5 text-green-600" />,
      links: [
        { title: "Partner Dashboard", href: "/partner/dashboard", description: "Manage your store" },
        { title: "Partner Analytics", href: "/partner/analytics", description: "View detailed analytics" },
        {
          title: "Analytics: Overview",
          href: "/partner/analytics?tab=overview",
          description: "Overview of your analytics",
        },
        {
          title: "Analytics: Products",
          href: "/partner/analytics?tab=products",
          description: "Product performance analytics",
        },
        { title: "Analytics: Customers", href: "/partner/analytics?tab=customers", description: "Customer insights" },
        {
          title: "Analytics: Geography",
          href: "/partner/analytics?tab=geography",
          description: "Geographic distribution",
        },
        {
          title: "Analytics: Competitors",
          href: "/partner/analytics?tab=competitors",
          description: "Competitor analysis",
        },
        { title: "Create Ad", href: "/partner/ads/create", description: "Create a new advertisement" },
        { title: "Promote your store", href: "/partner/promote", description: "Plans and sponsored campaigns" },
        { title: "Store Statistics", href: "/partner/stats", description: "Views, clicks and return on spend" },
        { title: "Partner Registration", href: "/partner-register", description: "Register as a partner" },
        { title: "Registration Success", href: "/partner-success", description: "Partner registration success" },
      ],
    },
    {
      title: "Admin",
      icon: <Settings className="h-5 w-5 text-green-600" />,
      links: [
        { title: "Marketplace Admin", href: "/admin/marketplace", description: "Manage marketplace" },
        { title: "Products Management", href: "/admin/marketplace?tab=products", description: "Manage products" },
        { title: "Promotions", href: "/admin/marketplace?tab=promotions", description: "Manage promotions" },
        { title: "Analytics", href: "/admin/marketplace?tab=analytics", description: "View marketplace analytics" },
        { title: "New Marketplace Item", href: "/admin/marketplace/new", description: "Add new marketplace item" },
        { title: "Deals Admin", href: "/admin/deals", description: "Manage deals and offers" },
        { title: "Monetization", href: "/admin/monetization", description: "Manage monetization options" },
        { title: "Revenue", href: "/admin/revenue", description: "What stores pay: plans and promotion" },
        { title: "Brand Settings", href: "/admin/brand", description: "Manage brand settings" },
      ],
    },
    {
      title: "User",
      icon: <User className="h-5 w-5 text-green-600" />,
      links: [
        { title: "Profile", href: "/profile", description: "View and edit your profile" },
        { title: "Settings", href: "/settings", description: "Manage your account settings" },
        { title: "Savings Statistics", href: "/statistics", description: "Track your savings" },
        { title: "Login", href: "/login", description: "Log in to your account" },
        { title: "Register", href: "/register", description: "Create a new account" },
        { title: "Loyalty Cards", href: "/loyalty-cards", description: "Manage your loyalty cards" },
        { title: "Rewards", href: "/rewards", description: "View your rewards" },
        { title: "Contributions", href: "/profile/contributions", description: "View your contributions" },
      ],
    },
    {
      title: "Subscription & Payments",
      icon: <CreditCard className="h-5 w-5 text-green-600" />,
      links: [
        { title: "Pricing Plans", href: "/pricing", description: "View subscription plans" },
        { title: "Subscription Settings", href: "/settings?tab=subscription", description: "Manage your subscription" },
        { title: "Payment Methods", href: "/settings?tab=payment", description: "Manage payment methods" },
        { title: "Billing History", href: "/settings?tab=billing", description: "View billing history" },
      ],
    },
    {
      title: "Information",
      icon: <Info className="h-5 w-5 text-green-600" />,
      links: [
        { title: "About Us", href: "/about", description: "Learn about Vela" },
        { title: "Contact Us", href: "/contact", description: "Get in touch with us" },
        { title: "Privacy Policy", href: "/privacy", description: "Our privacy policy" },
        { title: "Terms of Service", href: "/terms", description: "Our terms of service" },
        { title: "Site Map", href: "/sitemap", description: "Navigate through all pages" },
        { title: "FAQ", href: "/faq", description: "Frequently asked questions" },
        { title: "Help Center", href: "/help", description: "Get help with using Vela" },
        { title: "Test Users", href: "/test-users", description: "Test user credentials for development" },
      ],
    },
    {
      title: "Developer Resources",
      icon: <Code className="h-5 w-5 text-green-600" />,
      links: [
        { title: "Translation Files", href: "/translations", description: "Access platform translation files" },
        { title: "API Documentation", href: "/api-docs", description: "Developer API documentation" },
        { title: "Contribution Guidelines", href: "/contribute", description: "How to contribute to Vela" },
      ],
    },
    {
      title: "Mobile App",
      icon: <Smartphone className="h-5 w-5 text-green-600" />,
      links: [
        { title: "Download App", href: "/app", description: "Download the Vela mobile app" },
        { title: "App Features", href: "/app/features", description: "Learn about app features" },
        { title: "App Support", href: "/app/support", description: "Get support for the mobile app" },
      ],
    },
  ]

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to home
      </Link>

      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Site Map</h1>
        <p className="text-muted-foreground mb-8">Navigate through all pages of Vela</p>

        <div className="space-y-8">
          {siteMapCategories.map((category, index) => (
            <Card key={index}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2">
                  {category.icon}
                  {category.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {category.links.map((link, linkIndex) => (
                    <div key={linkIndex} className="group">
                      <Link
                        href={link.href}
                        className="block p-3 rounded-lg border hover:border-green-200 hover:bg-green-50 transition-colors"
                      >
                        <h3 className="font-medium group-hover:text-green-600">{link.title}</h3>
                        {link.description && <p className="text-sm text-muted-foreground mt-1">{link.description}</p>}
                      </Link>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
