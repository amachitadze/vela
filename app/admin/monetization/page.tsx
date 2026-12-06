"use client"

import { useState } from "react"
import Image from "next/image"
import {
  CheckCircle2,
  User,
  Package,
  Tag,
  DollarSign,
  Filter,
  Search,
  ArrowUpDown,
  XCircle,
  MoreHorizontal,
  Download,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useToast } from "@/components/ui/use-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import ProtectedRoute from "@/components/protected-route"

// Mock business users data
const mockBusinessUsers = [
  {
    id: "1",
    name: "Mercadona",
    logo: "/placeholder.svg?height=100&width=100",
    plan: "pro",
    status: "active",
    joinDate: "2023-01-15",
    storeType: "Supermarket",
    products: 120,
    revenue: 599.97,
    lastPayment: "2023-05-01",
    nextBilling: "2023-06-01",
  },
  {
    id: "2",
    name: "La Casa del Pan",
    logo: "/placeholder.svg?height=100&width=100",
    plan: "plus",
    status: "active",
    joinDate: "2023-02-20",
    storeType: "Bakery",
    products: 45,
    revenue: 149.97,
    lastPayment: "2023-05-05",
    nextBilling: "2023-06-05",
  },
  {
    id: "3",
    name: "Organic Market",
    logo: "/placeholder.svg?height=100&width=100",
    plan: "free",
    status: "active",
    joinDate: "2023-03-10",
    storeType: "Health Food Store",
    products: 12,
    revenue: 0,
    lastPayment: null,
    nextBilling: null,
  },
  {
    id: "4",
    name: "Local Butcher Shop",
    logo: "/placeholder.svg?height=100&width=100",
    plan: "plus",
    status: "overdue",
    joinDate: "2023-02-05",
    storeType: "Butcher Shop",
    products: 34,
    revenue: 89.97,
    lastPayment: "2023-04-05",
    nextBilling: "2023-05-05",
  },
  {
    id: "5",
    name: "Fresh Fruits Co.",
    logo: "/placeholder.svg?height=100&width=100",
    plan: "pro",
    status: "active",
    joinDate: "2023-01-30",
    storeType: "Fruit Market",
    products: 78,
    revenue: 599.97,
    lastPayment: "2023-05-10",
    nextBilling: "2023-06-10",
  },
]

// Mock product submissions
const mockProductSubmissions = [
  {
    id: "1",
    businessId: "3",
    businessName: "Organic Market",
    productName: "Organic Quinoa",
    category: "Grains",
    price: 5.99,
    image: "/placeholder.svg?height=100&width=100",
    status: "pending",
    submittedAt: "2023-05-15",
  },
  {
    id: "2",
    businessId: "2",
    businessName: "La Casa del Pan",
    productName: "Artisan Sourdough Bread",
    category: "Bakery",
    price: 4.49,
    image: "/placeholder.svg?height=100&width=100",
    status: "pending",
    submittedAt: "2023-05-14",
  },
  {
    id: "3",
    businessId: "4",
    businessName: "Local Butcher Shop",
    productName: "Grass-Fed Ribeye Steak",
    category: "Meat",
    price: 15.99,
    image: "/placeholder.svg?height=100&width=100",
    status: "pending",
    submittedAt: "2023-05-14",
  },
  {
    id: "4",
    businessId: "1",
    businessName: "Mercadona",
    productName: "Extra Virgin Olive Oil",
    category: "Oils",
    price: 8.99,
    image: "/placeholder.svg?height=100&width=100",
    status: "approved",
    submittedAt: "2023-05-12",
    processedAt: "2023-05-13",
  },
  {
    id: "5",
    businessId: "5",
    businessName: "Fresh Fruits Co.",
    productName: "Organic Avocados",
    category: "Fruits",
    price: 6.49,
    image: "/placeholder.svg?height=100&width=100",
    status: "rejected",
    submittedAt: "2023-05-10",
    processedAt: "2023-05-11",
    rejectionReason: "Price information inconsistent with market rates.",
  },
]

// Mock ad submissions
const mockAdSubmissions = [
  {
    id: "1",
    businessId: "1",
    businessName: "Mercadona",
    title: "Summer Sale - 25% Off",
    location: "top_banner",
    image: "/placeholder.svg?height=200&width=600",
    startDate: "2023-06-01",
    endDate: "2023-06-30",
    status: "pending",
    submittedAt: "2023-05-15",
  },
  {
    id: "2",
    businessId: "2",
    businessName: "La Casa del Pan",
    title: "Fresh Bread Daily",
    location: "mid_deals",
    image: "/placeholder.svg?height=200&width=600",
    startDate: "2023-05-20",
    endDate: "2023-06-20",
    status: "pending",
    submittedAt: "2023-05-14",
  },
  {
    id: "3",
    businessId: "5",
    businessName: "Fresh Fruits Co.",
    title: "Organic Fruits Delivery",
    location: "after_list",
    image: "/placeholder.svg?height=200&width=600",
    startDate: "2023-05-25",
    endDate: "2023-06-25",
    status: "pending",
    submittedAt: "2023-05-12",
  },
  {
    id: "4",
    businessId: "1",
    businessName: "Mercadona",
    title: "Weekly Promotions",
    location: "mid_deals",
    image: "/placeholder.svg?height=200&width=600",
    startDate: "2023-05-10",
    endDate: "2023-05-17",
    status: "approved",
    submittedAt: "2023-05-08",
    processedAt: "2023-05-09",
  },
  {
    id: "5",
    businessId: "4",
    businessName: "Local Butcher Shop",
    title: "Premium Meat Cuts",
    location: "top_banner",
    image: "/placeholder.svg?height=200&width=600",
    startDate: "2023-05-12",
    endDate: "2023-05-19",
    status: "rejected",
    submittedAt: "2023-05-10",
    processedAt: "2023-05-11",
    rejectionReason: "Banner image resolution too low. Please upload a higher quality image.",
  },
]

// Mock revenue overview
const mockRevenueOverview = {
  totalRevenue: 1439.88,
  monthlyRevenue: 299.97,
  subscriptionRevenue: 249.97,
  adRevenue: 50.0,
  revenueByPlan: [
    { plan: "free", count: 12, revenue: 0 },
    { plan: "plus", count: 8, revenue: 399.92 },
    { plan: "pro", count: 4, revenue: 1039.96 },
  ],
  revenueByMonth: [
    { month: "Jan", revenue: 149.99 },
    { month: "Feb", revenue: 199.98 },
    { month: "Mar", revenue: 249.97 },
    { month: "Apr", revenue: 279.97 },
    { month: "May", revenue: 299.97 },
  ],
  topBusinesses: [
    { id: "1", name: "Mercadona", revenue: 599.97 },
    { id: "5", name: "Fresh Fruits Co.", revenue: 599.97 },
    { id: "2", name: "La Casa del Pan", revenue: 149.97 },
  ],
}

export default function AdminMonetizationPage() {
  const [businessUsers, setBusinessUsers] = useState(mockBusinessUsers)
  const [productSubmissions, setProductSubmissions] = useState(mockProductSubmissions)
  const [adSubmissions, setAdSubmissions] = useState(mockAdSubmissions)
  const [revenue, setRevenue] = useState(mockRevenueOverview)
  const [searchQuery, setSearchQuery] = useState("")
  const [planFilter, setPlanFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedSubmission, setSelectedSubmission] = useState<any | null>(null)
  const [selectedAd, setSelectedAd] = useState<any | null>(null)
  const [selectedBusiness, setSelectedBusiness] = useState<any | null>(null)
  const { toast } = useToast()

  const filteredBusinesses = businessUsers.filter((business) => {
    const matchesSearch = business.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesPlan = planFilter === "all" || business.plan === planFilter
    const matchesStatus = statusFilter === "all" || business.status === statusFilter
    return matchesSearch && matchesPlan && matchesStatus
  })

  const handleApproveProduct = (submissionId: string) => {
    setProductSubmissions(
      productSubmissions.map((submission) =>
        submission.id === submissionId
          ? {
              ...submission,
              status: "approved",
              processedAt: new Date().toISOString().split("T")[0],
            }
          : submission,
      ),
    )
    toast({
      title: "Product approved",
      description: "The product has been approved and is now visible to users.",
    })
    setSelectedSubmission(null)
  }

  const handleRejectProduct = (submissionId: string, reason: string) => {
    setProductSubmissions(
      productSubmissions.map((submission) =>
        submission.id === submissionId
          ? {
              ...submission,
              status: "rejected",
              processedAt: new Date().toISOString().split("T")[0],
              rejectionReason: reason,
            }
          : submission,
      ),
    )
    toast({
      title: "Product rejected",
      description: "The product has been rejected. The partner has been notified.",
    })
    setSelectedSubmission(null)
  }

  const handleApproveAd = (adId: string) => {
    setAdSubmissions(
      adSubmissions.map((ad) =>
        ad.id === adId
          ? {
              ...ad,
              status: "approved",
              processedAt: new Date().toISOString().split("T")[0],
            }
          : ad,
      ),
    )
    toast({
      title: "Ad approved",
      description: "The advertisement has been approved and is now live.",
    })
    setSelectedAd(null)
  }

  const handleRejectAd = (adId: string, reason: string) => {
    setAdSubmissions(
      adSubmissions.map((ad) =>
        ad.id === adId
          ? {
              ...ad,
              status: "rejected",
              processedAt: new Date().toISOString().split("T")[0],
              rejectionReason: reason,
            }
          : ad,
      ),
    )
    toast({
      title: "Ad rejected",
      description: "The advertisement has been rejected. The partner has been notified.",
    })
    setSelectedAd(null)
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <header className="mb-8">
          <span className="mb-2 inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">Admin workspace</span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Monetization Management</h1>
          <p className="text-muted-foreground">Manage subscriptions, advertisements, and business accounts</p>
          <Button asChild className="mt-4">
            <a href="/admin/revenue">
              <DollarSign className="mr-2 h-4 w-4" />
              Open revenue dashboard
            </a>
          </Button>
        </header>

        <Tabs defaultValue="businesses" className="mb-8">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="businesses">
              <User className="mr-2 h-4 w-4" />
              Business Users
            </TabsTrigger>
            <TabsTrigger value="products">
              <Package className="mr-2 h-4 w-4" />
              Product Submissions
            </TabsTrigger>
            <TabsTrigger value="ads">
              <Tag className="mr-2 h-4 w-4" />
              Ad Submissions
            </TabsTrigger>
            <TabsTrigger value="revenue">
              <DollarSign className="mr-2 h-4 w-4" />
              Revenue
            </TabsTrigger>
          </TabsList>

          <TabsContent value="businesses" className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex-1 w-full">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search business users"
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Filter className="mr-2 h-4 w-4" />
                      {planFilter === "all" ? "All Plans" : planFilter.charAt(0).toUpperCase() + planFilter.slice(1)}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => setPlanFilter("all")}>All Plans</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setPlanFilter("free")}>Free</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setPlanFilter("plus")}>Plus</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setPlanFilter("pro")}>Pro</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Filter className="mr-2 h-4 w-4" />
                      {statusFilter === "all"
                        ? "All Status"
                        : statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => setStatusFilter("all")}>All Status</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter("active")}>Active</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter("overdue")}>Overdue</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter("suspended")}>Suspended</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {filteredBusinesses.length === 0 ? (
              <div className="text-center py-12 bg-muted rounded-lg">
                <User className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No Business Users Found</h3>
                <p className="text-muted-foreground mb-4">Try adjusting your search or filters</p>
              </div>
            ) : (
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-4 font-medium">
                            <button className="flex items-center">
                              <span>Business</span>
                              <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
                            </button>
                          </th>
                          <th className="text-left p-4 font-medium">
                            <button className="flex items-center">
                              <span>Plan</span>
                              <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
                            </button>
                          </th>
                          <th className="text-left p-4 font-medium">
                            <button className="flex items-center">
                              <span>Status</span>
                              <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
                            </button>
                          </th>
                          <th className="text-left p-4 font-medium">
                            <button className="flex items-center">
                              <span>Products</span>
                              <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
                            </button>
                          </th>
                          <th className="text-left p-4 font-medium">
                            <button className="flex items-center">
                              <span>Revenue</span>
                              <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
                            </button>
                          </th>
                          <th className="text-right p-4 font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredBusinesses.map((business) => (
                          <tr key={business.id} className="border-b hover:bg-muted/50">
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="relative h-10 w-10 overflow-hidden rounded-md">
                                  <Image
                                    src={business.logo || "/placeholder.svg"}
                                    alt={business.name}
                                    fill
                                    className="object-cover"
                                  />
                                </div>
                                <div>
                                  <div className="font-medium">{business.name}</div>
                                  <div className="text-xs text-muted-foreground">{business.storeType}</div>
                                </div>
                              </div>
                            </td>
                            <td className="p-4">
                              <Badge
                                className={
                                  business.plan === "pro"
                                    ? "bg-purple-100 text-purple-700"
                                    : business.plan === "plus"
                                      ? "bg-blue-100 text-blue-700"
                                      : "bg-gray-100 text-gray-700"
                                }
                              >
                                {business.plan.charAt(0).toUpperCase() + business.plan.slice(1)}
                              </Badge>
                            </td>
                            <td className="p-4">
                              <Badge
                                className={
                                  business.status === "active"
                                    ? "bg-green-100 text-green-700"
                                    : business.status === "overdue"
                                      ? "bg-yellow-100 text-yellow-700"
                                      : "bg-red-100 text-red-700"
                                }
                              >
                                {business.status.charAt(0).toUpperCase() + business.status.slice(1)}
                              </Badge>
                            </td>
                            <td className="p-4">{business.products}</td>
                            <td className="p-4">
                              €{business.revenue.toFixed(2)}
                              <div className="text-xs text-muted-foreground">
                                {business.nextBilling ? `Next: ${business.nextBilling}` : "—"}
                              </div>
                            </td>
                            <td className="p-4 text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm">
                                    <MoreHorizontal className="h-4 w-4" />
                                    <span className="sr-only">Menu</span>
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuItem onClick={() => setSelectedBusiness(business)}>
                                    View Details
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>Edit Plan</DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem className="text-red-500">Suspend Account</DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="products" className="space-y-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Product Submissions</h2>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Filter className="mr-2 h-4 w-4" />
                    Filter by Status
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem>All Submissions</DropdownMenuItem>
                  <DropdownMenuItem>Pending</DropdownMenuItem>
                  <DropdownMenuItem>Approved</DropdownMenuItem>
                  <DropdownMenuItem>Rejected</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {productSubmissions.map((submission) => (
                <Card key={submission.id} className="overflow-hidden">
                  <CardContent className="p-0">
                    <div className="flex items-start p-4">
                      <div className="relative h-16 w-16 overflow-hidden rounded-md mr-4">
                        <Image
                          src={submission.image || "/placeholder.svg"}
                          alt={submission.productName}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-medium">{submission.productName}</h3>
                            <p className="text-sm text-muted-foreground">
                              {submission.businessName} • {submission.category}
                            </p>
                          </div>
                          <Badge
                            className={
                              submission.status === "approved"
                                ? "bg-green-100 text-green-700"
                                : submission.status === "pending"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-red-100 text-red-700"
                            }
                          >
                            {submission.status.charAt(0).toUpperCase() + submission.status.slice(1)}
                          </Badge>
                        </div>
                        <div className="mt-2 flex justify-between items-center">
                          <div className="font-medium">€{submission.price.toFixed(2)}</div>
                          <div className="text-xs text-muted-foreground">Submitted: {submission.submittedAt}</div>
                        </div>

                        {submission.status === "rejected" && submission.rejectionReason && (
                          <div className="mt-2 bg-red-50 p-2 rounded-sm text-xs text-red-700">
                            <span className="font-medium">Reason:</span> {submission.rejectionReason}
                          </div>
                        )}
                      </div>
                    </div>

                    {submission.status === "pending" && (
                      <div className="border-t p-2 flex justify-end gap-2 bg-muted/30">
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => setSelectedSubmission({ ...submission, action: "reject" })}
                        >
                          <XCircle className="mr-1 h-4 w-4" />
                          Reject
                        </Button>
                        <Button size="sm" onClick={() => handleApproveProduct(submission.id)}>
                          <CheckCircle2 className="mr-1 h-4 w-4" />
                          Approve
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="ads" className="space-y-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Advertisement Submissions</h2>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Filter className="mr-2 h-4 w-4" />
                    Filter by Status
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem>All Ads</DropdownMenuItem>
                  <DropdownMenuItem>Pending</DropdownMenuItem>
                  <DropdownMenuItem>Active</DropdownMenuItem>
                  <DropdownMenuItem>Rejected</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {adSubmissions.map((ad) => (
                <Card key={ad.id} className="overflow-hidden">
                  <CardContent className="p-0">
                    <div className="relative h-32 w-full overflow-hidden">
                      <Image src={ad.image || "/placeholder.svg"} alt={ad.title} fill className="object-cover" />
                      <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                        {ad.location === "top_banner"
                          ? "Top Banner"
                          : ad.location === "mid_deals"
                            ? "Mid Deals"
                            : "After List"}
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-medium">{ad.title}</h3>
                          <p className="text-sm text-muted-foreground">{ad.businessName}</p>
                        </div>
                        <Badge
                          className={
                            ad.status === "approved"
                              ? "bg-green-100 text-green-700"
                              : ad.status === "pending"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-red-100 text-red-700"
                          }
                        >
                          {ad.status.charAt(0).toUpperCase() + ad.status.slice(1)}
                        </Badge>
                      </div>

                      <div className="text-xs text-muted-foreground mb-2">
                        {ad.startDate} to {ad.endDate}
                      </div>

                      {ad.status === "rejected" && ad.rejectionReason && (
                        <div className="mt-2 bg-red-50 p-2 rounded-sm text-xs text-red-700">
                          <span className="font-medium">Reason:</span> {ad.rejectionReason}
                        </div>
                      )}
                    </div>

                    {ad.status === "pending" && (
                      <div className="border-t p-2 flex justify-end gap-2 bg-muted/30">
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => setSelectedAd({ ...ad, action: "reject" })}
                        >
                          <XCircle className="mr-1 h-4 w-4" />
                          Reject
                        </Button>
                        <Button size="sm" onClick={() => handleApproveAd(ad.id)}>
                          <CheckCircle2 className="mr-1 h-4 w-4" />
                          Approve
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="revenue" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">€{revenue.totalRevenue.toFixed(2)}</div>
                  <p className="text-xs text-muted-foreground">All-time</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">€{revenue.monthlyRevenue.toFixed(2)}</div>
                  <p className="text-xs text-muted-foreground">Current month</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Ad Revenue</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">€{revenue.adRevenue.toFixed(2)}</div>
                  <p className="text-xs text-muted-foreground">Current month</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue by Plan</CardTitle>
                  <CardDescription>Breakdown of revenue by subscription plan</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {revenue.revenueByPlan.map((plan) => (
                      <div key={plan.plan}>
                        <div className="flex justify-between items-center mb-1">
                          <div className="flex items-center">
                            <Badge
                              className={
                                plan.plan === "pro"
                                  ? "bg-purple-100 text-purple-700 mr-2"
                                  : plan.plan === "plus"
                                    ? "bg-blue-100 text-blue-700 mr-2"
                                    : "bg-gray-100 text-gray-700 mr-2"
                              }
                            >
                              {plan.plan.charAt(0).toUpperCase() + plan.plan.slice(1)}
                            </Badge>
                            <span>{plan.count} businesses</span>
                          </div>
                          <div className="font-bold">€{plan.revenue.toFixed(2)}</div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div
                            className={
                              plan.plan === "pro"
                                ? "bg-purple-600 h-2.5 rounded-full"
                                : plan.plan === "plus"
                                  ? "bg-blue-600 h-2.5 rounded-full"
                                  : "bg-gray-600 h-2.5 rounded-full"
                            }
                            style={{
                              width: `${(plan.revenue / revenue.totalRevenue) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Monthly Revenue Trend</CardTitle>
                  <CardDescription>Revenue for the last 5 months</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-60 flex items-end justify-between gap-2">
                    {revenue.revenueByMonth.map((month) => (
                      <div key={month.month} className="flex flex-col items-center">
                        <div
                          className="bg-primary w-12 rounded-t-md"
                          style={{
                            height: `${(month.revenue / Math.max(...revenue.revenueByMonth.map((m) => m.revenue))) * 180}px`,
                          }}
                        />
                        <div className="mt-2 text-xs">{month.month}</div>
                        <div className="text-xs font-medium">€{month.revenue.toFixed(2)}</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Top Revenue-Generating Businesses</CardTitle>
                <CardDescription>Businesses with highest contribution to revenue</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {revenue.topBusinesses.map((business, index) => (
                    <div key={business.id} className="flex items-center gap-4">
                      <div className="font-bold text-lg text-muted-foreground">{index + 1}</div>
                      <div className="flex-1">
                        <div className="font-medium">{business.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {(() => {
                            const plan = businessUsers.find((b) => b.id === business.id)?.plan ?? ""
                            return plan.charAt(0).toUpperCase() + plan.slice(1)
                          })()}{" "}
                          plan
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">€{business.revenue.toFixed(2)}</div>
                        <div className="text-xs text-muted-foreground">
                          {((business.revenue / revenue.totalRevenue) * 100).toFixed(1)}% of total
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="border-t pt-4">
                <Button variant="outline" className="w-full bg-transparent">
                  <Download className="mr-2 h-4 w-4" />
                  Export Revenue Report
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Reject Product Dialog */}
        {selectedSubmission && selectedSubmission.action === "reject" && (
          <Dialog open={true} onOpenChange={() => setSelectedSubmission(null)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Reject Product Submission</DialogTitle>
                <DialogDescription>
                  Please provide a reason for rejecting this product submission. This will be shown to the business
                  partner.
                </DialogDescription>
              </DialogHeader>
              <div className="py-4">
                <div className="flex items-center gap-3 mb-4">
                  <div className="relative h-12 w-12 overflow-hidden rounded-md">
                    <Image
                      src={selectedSubmission.image || "/placeholder.svg"}
                      alt={selectedSubmission.productName}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <div className="font-medium">{selectedSubmission.productName}</div>
                    <div className="text-sm text-muted-foreground">{selectedSubmission.businessName}</div>
                  </div>
                </div>

                <label htmlFor="rejection-reason" className="block text-sm font-medium mb-2">
                  Rejection Reason
                </label>
                <textarea
                  id="rejection-reason"
                  className="w-full border rounded-xl p-2 h-24"
                  placeholder="Enter reason for rejection..."
                ></textarea>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedSubmission(null)}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={() =>
                    handleRejectProduct(
                      selectedSubmission.id,
                      (document.getElementById("rejection-reason") as HTMLTextAreaElement).value,
                    )
                  }
                >
                  Reject Product
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        {/* Reject Ad Dialog */}
        {selectedAd && selectedAd.action === "reject" && (
          <Dialog open={true} onOpenChange={() => setSelectedAd(null)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Reject Advertisement</DialogTitle>
                <DialogDescription>
                  Please provide a reason for rejecting this advertisement. This will be shown to the business partner.
                </DialogDescription>
              </DialogHeader>
              <div className="py-4">
                <div className="relative h-32 w-full overflow-hidden rounded-md mb-4">
                  <Image
                    src={selectedAd.image || "/placeholder.svg"}
                    alt={selectedAd.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="mb-4">
                  <div className="font-medium">{selectedAd.title}</div>
                  <div className="text-sm text-muted-foreground">{selectedAd.businessName}</div>
                </div>

                <label htmlFor="ad-rejection-reason" className="block text-sm font-medium mb-2">
                  Rejection Reason
                </label>
                <textarea
                  id="ad-rejection-reason"
                  className="w-full border rounded-xl p-2 h-24"
                  placeholder="Enter reason for rejection..."
                ></textarea>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedAd(null)}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={() =>
                    handleRejectAd(
                      selectedAd.id,
                      (document.getElementById("ad-rejection-reason") as HTMLTextAreaElement).value,
                    )
                  }
                >
                  Reject Advertisement
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        {/* Business Details Dialog */}
        {selectedBusiness && (
          <Dialog open={true} onOpenChange={() => setSelectedBusiness(null)}>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle>Business Details</DialogTitle>
                <DialogDescription>Detailed information about the business account</DialogDescription>
              </DialogHeader>
              <div className="py-4">
                <div className="flex flex-col sm:flex-row gap-6 mb-6">
                  <div className="flex flex-col items-center">
                    <div className="relative h-32 w-32 overflow-hidden rounded-lg mb-2">
                      <Image
                        src={selectedBusiness.logo || "/placeholder.svg"}
                        alt={selectedBusiness.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <Badge
                      className={
                        selectedBusiness.status === "active"
                          ? "bg-green-100 text-green-700"
                          : selectedBusiness.status === "overdue"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-red-100 text-red-700"
                      }
                    >
                      {selectedBusiness.status.charAt(0).toUpperCase() + selectedBusiness.status.slice(1)}
                    </Badge>
                  </div>

                  <div className="flex-1">
                    <h2 className="text-xl font-bold mb-1">{selectedBusiness.name}</h2>
                    <p className="text-muted-foreground mb-4">{selectedBusiness.storeType}</p>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm font-medium text-muted-foreground">Join Date</div>
                        <div>{selectedBusiness.joinDate}</div>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-muted-foreground">Plan</div>
                        <Badge
                          className={
                            selectedBusiness.plan === "pro"
                              ? "bg-purple-100 text-purple-700"
                              : selectedBusiness.plan === "plus"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-gray-100 text-gray-700"
                          }
                        >
                          {selectedBusiness.plan.charAt(0).toUpperCase() + selectedBusiness.plan.slice(1)}
                        </Badge>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-muted-foreground">Products Listed</div>
                        <div>{selectedBusiness.products}</div>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-muted-foreground">Total Revenue</div>
                        <div className="font-medium">€{selectedBusiness.revenue.toFixed(2)}</div>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-muted-foreground">Last Payment</div>
                        <div>{selectedBusiness.lastPayment || "—"}</div>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-muted-foreground">Next Billing</div>
                        <div>{selectedBusiness.nextBilling || "—"}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedBusiness(null)}>
                  Close
                </Button>
                <Button>Edit Plan</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </ProtectedRoute>
  )
}
