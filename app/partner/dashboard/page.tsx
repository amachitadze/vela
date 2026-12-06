"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  Package,
  Tag,
  BarChart,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  AlertCircle,
  ArrowUpDown,
  Upload,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { useAuthStore } from "@/lib/auth-store"
import ProtectedRoute from "@/components/protected-route"
import PromoShell from "@/components/partner/promo-shell"
import PriceManager, { useAdminUser } from "@/components/admin/price-manager"
import { useWorkspace } from "@/hooks/use-workspace"
import { BarcodeScanner } from "@/components/barcode-scanner"

// Mock products data
const mockProducts = [
  {
    id: "1",
    name: "Organic Bananas",
    price: 1.99,
    originalPrice: 2.49,
    category: "Fruits",
    image: "/placeholder.svg?height=200&width=200",
    stock: 50,
    barcode: "7501031311309",
    status: "approved",
    createdAt: "2023-05-01",
  },
  {
    id: "2",
    name: "Extra Virgin Olive Oil",
    price: 8.99,
    originalPrice: 10.99,
    category: "Oils & Vinegars",
    image: "/placeholder.svg?height=200&width=200",
    stock: 25,
    barcode: "8410182043303",
    status: "approved",
    createdAt: "2023-05-02",
  },
  {
    id: "3",
    name: "Free Range Eggs (Dozen)",
    price: 4.49,
    originalPrice: 4.99,
    category: "Dairy & Eggs",
    image: "/placeholder.svg?height=200&width=200",
    stock: 30,
    barcode: "5060075600213",
    status: "pending",
    createdAt: "2023-05-03",
  },
  {
    id: "4",
    name: "Whole Grain Bread",
    price: 3.29,
    originalPrice: 3.79,
    category: "Bakery",
    image: "/placeholder.svg?height=200&width=200",
    stock: 15,
    barcode: "5000169116303",
    status: "approved",
    createdAt: "2023-05-04",
  },
  {
    id: "5",
    name: "Grass-Fed Ground Beef",
    price: 7.99,
    originalPrice: 9.99,
    category: "Meat",
    image: "/placeholder.svg?height=200&width=200",
    stock: 10,
    barcode: "2001111067900",
    status: "rejected",
    createdAt: "2023-05-05",
    rejectionReason: "Product information incomplete. Please add nutritional information and country of origin.",
  },
]

// Mock data for analytics
const mockAnalytics = {
  totalProducts: 42,
  productViews: 1250,
  priceCompares: 890,
  cartAdds: 320,
  topViewedProducts: [
    { id: "1", name: "Organic Bananas", views: 150 },
    { id: "2", name: "Extra Virgin Olive Oil", views: 120 },
    { id: "4", name: "Whole Grain Bread", views: 95 },
  ],
  priceCompetitors: [
    { name: "Mercadona", betterPrices: 12, worsePrices: 18 },
    { name: "Carrefour", betterPrices: 15, worsePrices: 15 },
    { name: "Lidl", betterPrices: 20, worsePrices: 10 },
  ],
  productsByCategory: [
    { category: "Fruits & Vegetables", count: 12 },
    { category: "Dairy & Eggs", count: 8 },
    { category: "Meat & Seafood", count: 7 },
    { category: "Bakery", count: 5 },
    { category: "Oils & Vinegars", count: 4 },
    { category: "Other", count: 6 },
  ],
}

function LegacyPartnerDashboard() {
  const [products, setProducts] = useState(mockProducts)
  const [filteredProducts, setFilteredProducts] = useState(mockProducts)
  const [analytics, setAnalytics] = useState(mockAnalytics)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [showBarcodeScanner, setShowBarcodeScanner] = useState(false)
  const [barcode, setBarcode] = useState("")
  const [productToEdit, setProductToEdit] = useState<any | null>(null)
  const [productToDelete, setProductToDelete] = useState<string | null>(null)
  const [sortField, setSortField] = useState<string>("name")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")
  const { toast } = useToast()
  const { user } = useAuthStore()

  useEffect(() => {
    // Filter products based on search query and status filter
    let filtered = [...products]

    if (searchQuery) {
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.barcode.includes(searchQuery),
      )
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((product) => product.status === statusFilter)
    }

    // Sort products
    filtered.sort((a, b) => {
      let compareA = a[sortField as keyof typeof a]
      let compareB = b[sortField as keyof typeof b]

      // Handle string comparison
      if (typeof compareA === "string" && typeof compareB === "string") {
        compareA = compareA.toLowerCase()
        compareB = compareB.toLowerCase()
      }

      if (compareA === undefined || compareB === undefined) return 0
      if (compareA < compareB) return sortDirection === "asc" ? -1 : 1
      if (compareA > compareB) return sortDirection === "asc" ? 1 : -1
      return 0
    })

    setFilteredProducts(filtered)
  }, [products, searchQuery, statusFilter, sortField, sortDirection])

  const handleBarcodeDetected = (detectedBarcode: string) => {
    setBarcode(detectedBarcode)
    setShowBarcodeScanner(false)

    // Auto-populate the product form with the barcode
    setProductToEdit({
      id: "",
      name: "",
      price: 0,
      originalPrice: 0,
      category: "",
      image: "/placeholder.svg?height=200&width=200",
      stock: 0,
      barcode: detectedBarcode,
      status: "pending",
      createdAt: new Date().toISOString().split("T")[0],
    })
  }

  const handleSaveProduct = () => {
    if (!productToEdit) return

    // If it's a new product
    if (!productToEdit.id) {
      const newProduct = {
        ...productToEdit,
        id: `${products.length + 1}`,
        status: "pending",
      }
      setProducts([...products, newProduct])
      toast({
        title: "Product submitted",
        description: "Your product has been submitted for approval.",
      })
    } else {
      // If it's an edit
      setProducts(products.map((p) => (p.id === productToEdit.id ? { ...productToEdit, status: "pending" } : p)))
      toast({
        title: "Product updated",
        description: "Your product has been updated and submitted for approval.",
      })
    }

    setProductToEdit(null)
  }

  const handleDeleteProduct = () => {
    if (productToDelete) {
      setProducts(products.filter((p) => p.id !== productToDelete))
      toast({
        title: "Product deleted",
        description: "Your product has been deleted.",
      })
      setProductToDelete(null)
    }
  }

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-200">Approved</Badge>
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-200">Pending</Badge>
      case "rejected":
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-200">Rejected</Badge>
      default:
        return null
    }
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <header className="mb-8">
          <span className="mb-2 inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">Partner workspace</span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Partner Dashboard</h1>
          <p className="text-muted-foreground">Manage your products and view performance analytics</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/partner/promote">
                <Tag className="mr-2 h-4 w-4" />
                Promote your store
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/partner/stats">
                <BarChart className="mr-2 h-4 w-4" />
                Statistics
              </Link>
            </Button>
          </div>
        </header>

        <Tabs defaultValue="products" className="mb-8">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="products">
              <Package className="mr-2 h-4 w-4" />
              Products
            </TabsTrigger>
            <TabsTrigger value="analytics">
              <BarChart className="mr-2 h-4 w-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="ads">
              <Tag className="mr-2 h-4 w-4" />
              Promotions & Ads
            </TabsTrigger>
          </TabsList>

          <div className="flex justify-end mt-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/partner/analytics">
                <BarChart className="mr-2 h-4 w-4" />
                Advanced Analytics
              </Link>
            </Button>
          </div>

          <TabsContent value="products" className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex-1 w-full">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search products by name, category or barcode"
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
                      {statusFilter === "all"
                        ? "All Status"
                        : statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => setStatusFilter("all")}>All Status</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter("approved")}>Approved</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter("pending")}>Pending</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter("rejected")}>Rejected</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      onClick={() =>
                        setProductToEdit({
                          id: "",
                          name: "",
                          price: 0,
                          originalPrice: 0,
                          category: "",
                          image: "/placeholder.svg?height=200&width=200",
                          stock: 0,
                          barcode: "",
                          status: "pending",
                          createdAt: new Date().toISOString().split("T")[0],
                        })
                      }
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Product
                    </Button>
                  </DialogTrigger>
                </Dialog>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-12 bg-muted rounded-lg">
                <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No Products Found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchQuery ? "Try adjusting your search or filters" : "Start by adding your first product"}
                </p>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      onClick={() =>
                        setProductToEdit({
                          id: "",
                          name: "",
                          price: 0,
                          originalPrice: 0,
                          category: "",
                          image: "/placeholder.svg?height=200&width=200",
                          stock: 0,
                          barcode: "",
                          status: "pending",
                          createdAt: new Date().toISOString().split("T")[0],
                        })
                      }
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Your First Product
                    </Button>
                  </DialogTrigger>
                </Dialog>
              </div>
            ) : (
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-4 font-medium">
                            <button className="flex items-center" onClick={() => handleSort("name")}>
                              <span>Product</span>
                              <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
                            </button>
                          </th>
                          <th className="text-left p-4 font-medium">
                            <button className="flex items-center" onClick={() => handleSort("price")}>
                              <span>Price</span>
                              <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
                            </button>
                          </th>
                          <th className="text-left p-4 font-medium">
                            <button className="flex items-center" onClick={() => handleSort("category")}>
                              <span>Category</span>
                              <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
                            </button>
                          </th>
                          <th className="text-left p-4 font-medium">
                            <button className="flex items-center" onClick={() => handleSort("stock")}>
                              <span>Stock</span>
                              <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
                            </button>
                          </th>
                          <th className="text-left p-4 font-medium">
                            <button className="flex items-center" onClick={() => handleSort("status")}>
                              <span>Status</span>
                              <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
                            </button>
                          </th>
                          <th className="text-right p-4 font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredProducts.map((product) => (
                          <tr key={product.id} className="border-b hover:bg-muted/50">
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="relative h-10 w-10 overflow-hidden rounded-md">
                                  <Image
                                    src={product.image || "/placeholder.svg"}
                                    alt={product.name}
                                    fill
                                    className="object-cover"
                                  />
                                </div>
                                <div>
                                  <div className="font-medium">{product.name}</div>
                                  <div className="text-xs text-muted-foreground">Barcode: {product.barcode}</div>
                                </div>
                              </div>
                            </td>
                            <td className="p-4">
                              <div className="font-medium">€{product.price.toFixed(2)}</div>
                              {product.originalPrice > product.price && (
                                <div className="text-xs text-muted-foreground line-through">
                                  €{product.originalPrice.toFixed(2)}
                                </div>
                              )}
                            </td>
                            <td className="p-4">{product.category}</td>
                            <td className="p-4">{product.stock}</td>
                            <td className="p-4">
                              {getStatusBadge(product.status)}
                              {product.status === "rejected" && product.rejectionReason && (
                                <div className="mt-1 flex items-start gap-1">
                                  <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                                  <span className="text-xs text-red-600">{product.rejectionReason}</span>
                                </div>
                              )}
                            </td>
                            <td className="p-4 text-right">
                              <div className="flex justify-end gap-2">
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button variant="ghost" size="icon" onClick={() => setProductToEdit(product)}>
                                      <Edit className="h-4 w-4" />
                                      <span className="sr-only">Edit</span>
                                    </Button>
                                  </DialogTrigger>
                                </Dialog>
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                      onClick={() => setProductToDelete(product.id)}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                      <span className="sr-only">Delete</span>
                                    </Button>
                                  </DialogTrigger>
                                </Dialog>
                              </div>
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

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Products</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics.totalProducts}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Product Views</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics.productViews}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Price Comparisons</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics.priceCompares}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Added to Lists</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics.cartAdds}</div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <Card>
                <CardHeader>
                  <CardTitle>Top Viewed Products</CardTitle>
                  <CardDescription>Most popular products in the last 30 days</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.topViewedProducts.map((product, index) => (
                      <div key={product.id} className="flex items-center gap-4">
                        <div className="font-bold text-lg text-muted-foreground">{index + 1}</div>
                        <div className="flex-1">
                          <div className="font-medium">{product.name}</div>
                          <div className="text-sm text-muted-foreground">{product.views} views</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" size="sm" className="w-full">
                    View All Analytics
                  </Button>
                </CardFooter>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Price Competitiveness</CardTitle>
                  <CardDescription>How your prices compare to competitors</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.priceCompetitors.map((competitor) => (
                      <div key={competitor.name}>
                        <div className="flex justify-between items-center mb-1">
                          <div className="font-medium">{competitor.name}</div>
                          <div className="text-sm">
                            <span className="text-green-600 font-medium">{competitor.betterPrices} better</span>
                            {" / "}
                            <span className="text-red-600 font-medium">{competitor.worsePrices} worse</span>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                          <div
                            className="bg-primary h-2.5"
                            style={{
                              width: `${(competitor.betterPrices / (competitor.betterPrices + competitor.worsePrices)) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" size="sm" className="w-full">
                    View Price Comparison
                  </Button>
                </CardFooter>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Products by Category</CardTitle>
                <CardDescription>Breakdown of your product catalog</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics.productsByCategory.map((category) => (
                    <div key={category.category}>
                      <div className="flex justify-between items-center mb-1">
                        <div className="font-medium">{category.category}</div>
                        <div className="font-bold">{category.count}</div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div
                          className="bg-primary h-2.5 rounded-full"
                          style={{
                            width: `${(category.count / analytics.totalProducts) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" size="sm" className="w-full">
                  Export Data
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="ads" className="space-y-6">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-xl font-bold">Promotions & Advertisements</h2>
                <p className="text-muted-foreground">Create and manage promotional content</p>
              </div>
              <Button asChild>
                <Link href="/partner/ads/create">
                  <Plus className="mr-2 h-4 w-4" />
                  Create New Ad
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="pb-0">
                  <CardTitle className="text-lg font-medium">Top Banner Ad</CardTitle>
                  <CardDescription>Shown at the top of homepage</CardDescription>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="relative h-32 w-full rounded-lg overflow-hidden border mb-4">
                    <Image src="/placeholder.svg?height=200&width=600" alt="Top banner" fill className="object-cover" />
                    <div className="absolute top-2 right-2">
                      <Badge variant="outline" className="bg-white/80">
                        Active
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Duration</span>
                      <span className="text-sm">May 10 - Jun 10, 2023</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Views</span>
                      <span className="text-sm">1,245</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Clicks</span>
                      <span className="text-sm">87</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">CTR</span>
                      <span className="text-sm">6.99%</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button variant="outline" size="sm">
                    Edit
                  </Button>
                  <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700 hover:bg-red-50">
                    Pause
                  </Button>
                </CardFooter>
              </Card>

              <Card>
                <CardHeader className="pb-0">
                  <CardTitle className="text-lg font-medium">Mid Deals Banner</CardTitle>
                  <CardDescription>Shown in the deals section</CardDescription>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="relative h-32 w-full rounded-lg overflow-hidden border mb-4">
                    <Image
                      src="/placeholder.svg?height=200&width=600"
                      alt="Mid deals banner"
                      fill
                      className="object-cover"
                    />
                    <div className="absolute top-2 right-2">
                      <Badge variant="outline" className="bg-white/80">
                        Active
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Duration</span>
                      <span className="text-sm">May 15 - Jun 15, 2023</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Views</span>
                      <span className="text-sm">985</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Clicks</span>
                      <span className="text-sm">52</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">CTR</span>
                      <span className="text-sm">5.28%</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button variant="outline" size="sm">
                    Edit
                  </Button>
                  <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700 hover:bg-red-50">
                    Pause
                  </Button>
                </CardFooter>
              </Card>

              <Card>
                <CardHeader className="pb-0">
                  <CardTitle className="text-lg font-medium">After List Ad</CardTitle>
                  <CardDescription>Shown after shopping lists</CardDescription>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="relative h-32 w-full rounded-lg overflow-hidden border mb-4 bg-muted flex items-center justify-center">
                    <Plus className="h-8 w-8 text-muted-foreground" />
                  </div>

                  <div className="text-center py-4">
                    <h3 className="font-medium mb-2">No Active Ad</h3>
                    <p className="text-sm text-muted-foreground mb-4">Create an ad to display after shopping lists</p>
                    <Button size="sm" asChild>
                      <Link href="/partner/ads/create">Create Ad</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Performance Overview</CardTitle>
                <CardDescription>Ad performance in the last 30 days</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="text-sm text-muted-foreground mb-1">Total Views</div>
                    <div className="text-2xl font-bold">2,230</div>
                  </div>
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="text-sm text-muted-foreground mb-1">Total Clicks</div>
                    <div className="text-2xl font-bold">139</div>
                  </div>
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="text-sm text-muted-foreground mb-1">Average CTR</div>
                    <div className="text-2xl font-bold">6.23%</div>
                  </div>
                </div>

                <div className="text-center py-8">
                  {/* Placeholder for a chart */}
                  <div className="h-64 bg-muted rounded-lg flex items-center justify-center">
                    <p className="text-muted-foreground">Performance Chart (30 days)</p>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full">
                  View Detailed Analytics
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Product Edit Dialog */}
        {productToEdit && (
          <Dialog open={!!productToEdit} onOpenChange={(open) => !open && setProductToEdit(null)}>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>{productToEdit.id ? "Edit Product" : "Add New Product"}</DialogTitle>
                <DialogDescription>
                  {productToEdit.id ? "Update your product information" : "Add a new product to your inventory"}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="product-name">Product Name</Label>
                  <Input
                    id="product-name"
                    value={productToEdit.name}
                    onChange={(e) => setProductToEdit({ ...productToEdit, name: e.target.value })}
                    placeholder="Enter product name"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="product-price">Price (€)</Label>
                    <Input
                      id="product-price"
                      type="number"
                      step="0.01"
                      value={productToEdit.price}
                      onChange={(e) => setProductToEdit({ ...productToEdit, price: Number.parseFloat(e.target.value) })}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="product-original-price">Original</Label>
                    <Input
                      id="product-original-price"
                      type="number"
                      step="0.01"
                      value={productToEdit.originalPrice}
                      onChange={(e) =>
                        setProductToEdit({ ...productToEdit, originalPrice: Number.parseFloat(e.target.value) })
                      }
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="product-category">Category</Label>
                    <Input
                      id="product-category"
                      value={productToEdit.category}
                      onChange={(e) => setProductToEdit({ ...productToEdit, category: e.target.value })}
                      placeholder="Enter category"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="product-stock">Stock</Label>
                    <Input
                      id="product-stock"
                      type="number"
                      value={productToEdit.stock}
                      onChange={(e) => setProductToEdit({ ...productToEdit, stock: Number.parseInt(e.target.value) })}
                      placeholder="0"
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <div className="flex justify-between items-center">
                    <Label htmlFor="product-barcode">Barcode</Label>
                    <Button type="button" variant="outline" size="sm" onClick={() => setShowBarcodeScanner(true)}>
                      Scan Barcode
                    </Button>
                  </div>
                  <Input
                    id="product-barcode"
                    value={productToEdit.barcode}
                    onChange={(e) => setProductToEdit({ ...productToEdit, barcode: e.target.value })}
                    placeholder="Enter barcode"
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Product Image</Label>
                  <div className="flex items-center gap-4">
                    <div className="relative h-20 w-20 overflow-hidden rounded-lg border">
                      <Image
                        src={productToEdit.image || "/placeholder.svg"}
                        alt="Product image"
                        fill
                        className="object-cover"
                      />
                    </div>
                    <Button variant="outline">
                      <Upload className="mr-2 h-4 w-4" />
                      Upload Image
                    </Button>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setProductToEdit(null)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveProduct}>{productToEdit.id ? "Update Product" : "Add Product"}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        {/* Delete Confirmation Dialog */}
        {productToDelete && (
          <Dialog open={!!productToDelete} onOpenChange={(open) => !open && setProductToDelete(null)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirm Deletion</DialogTitle>
                <DialogDescription>
                  Are you sure you want to delete this product? This action cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setProductToDelete(null)}>
                  Cancel
                </Button>
                <Button variant="destructive" onClick={handleDeleteProduct}>
                  Delete Product
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        {/* Barcode Scanner Dialog */}
        {showBarcodeScanner && (
          <Dialog open={showBarcodeScanner} onOpenChange={setShowBarcodeScanner}>
            <DialogContent className="sm:max-w-[500px] h-[500px]">
              <DialogHeader>
                <DialogTitle>Scan Barcode</DialogTitle>
                <DialogDescription>Position the barcode within the scanner frame</DialogDescription>
              </DialogHeader>
              <div className="flex-1 h-full">
                <BarcodeScanner onDetected={handleBarcodeDetected} />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowBarcodeScanner(false)}>
                  Cancel
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </ProtectedRoute>
  )
}

/** A store account (or the super admin) works with real prices; demo accounts keep the sample dashboard. */
export default function PartnerDashboardPage() {
  const adminUser = useAdminUser()
  const { store } = useWorkspace()
  if (adminUser === undefined) return null
  if (!adminUser) return <LegacyPartnerDashboard />
  return (
    <ProtectedRoute>
      <PromoShell
        title={adminUser.role === "partner" ? `${store} · Prices` : "Store prices"}
        subtitle="Set your prices and offers. Shoppers see every change immediately in search, product pages and recipes."
        demo={false}
      >
        <PriceManager user={adminUser} />
      </PromoShell>
    </ProtectedRoute>
  )
}