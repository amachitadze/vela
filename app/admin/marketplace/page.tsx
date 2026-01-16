"use client"

import { Badge } from "@/components/ui/badge"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Store,
  Package,
  Tag,
  BarChart,
  Plus,
  Search,
  Edit,
  Trash2,
  Upload,
  Save,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  RefreshCw,
  Download,
  LineChart,
  PieChart,
  BarChart3,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import ProtectedRoute from "@/components/protected-route"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"

// Mock data for store
const mockStore = {
  id: "mercadona-1",
  name: "Mercadona",
  logo: "/placeholder.svg?height=200&width=200",
  banner: "/placeholder.svg?height=400&width=1200",
  description: "Mercadona is a Spanish supermarket chain. It is the largest supermarket chain in Spain.",
  address: "Calle Gran Vía 1, Madrid",
  openHours: "9:00 - 21:30",
  phone: "+34 900 500 103",
  website: "https://www.mercadona.es",
  email: "info@mercadona.es",
}

// Mock data for products
const mockProducts = [
  {
    id: "1",
    name: "Olive Oil Extra Virgin",
    image: "/placeholder.svg?height=200&width=200",
    price: 6.49,
    originalPrice: 8.99,
    category: "oils",
    stock: 150,
    sku: "OIL-001",
    barcode: "8410179001234",
  },
  {
    id: "2",
    name: "Fresh Avocados (Pack of 4)",
    image: "/placeholder.svg?height=200&width=200",
    price: 3.49,
    originalPrice: 4.99,
    category: "fruits",
    stock: 75,
    sku: "FRT-002",
    barcode: "8410179002345",
  },
  {
    id: "3",
    name: "Serrano Ham (100g)",
    image: "/placeholder.svg?height=200&width=200",
    price: 5.99,
    originalPrice: 7.99,
    category: "meat",
    stock: 50,
    sku: "MET-003",
    barcode: "8410179003456",
  },
  {
    id: "4",
    name: "Spanish Manchego Cheese",
    image: "/placeholder.svg?height=200&width=200",
    price: 9.99,
    originalPrice: 12.99,
    category: "dairy",
    stock: 60,
    sku: "DRY-004",
    barcode: "8410179004567",
  },
  {
    id: "5",
    name: "Organic Milk (1L)",
    image: "/placeholder.svg?height=200&width=200",
    price: 1.19,
    originalPrice: 1.49,
    category: "dairy",
    stock: 200,
    sku: "DRY-005",
    barcode: "8410179005678",
  },
]

// Mock data for promotions
const mockPromotions = [
  {
    id: "1",
    title: "Summer Sale",
    description: "Get up to 30% off on selected products",
    startDate: "2023-06-01",
    endDate: "2023-08-31",
    discountPercentage: 30,
    products: ["1", "2", "3"],
    active: true,
  },
  {
    id: "2",
    title: "Back to School",
    description: "Special discounts on breakfast items",
    startDate: "2023-09-01",
    endDate: "2023-09-30",
    discountPercentage: 15,
    products: ["4", "5"],
    active: false,
  },
]

// Mock data for analytics
const mockAnalytics = {
  totalSales: 12500,
  totalOrders: 450,
  averageOrderValue: 27.78,
  totalViews: 12500,
  totalClicks: 3200,
  conversionRate: 4.8,
  revenue: 2850.75,
  topSellingProducts: [
    { id: "1", name: "Olive Oil Extra Virgin", sales: 120 },
    { id: "5", name: "Organic Milk (1L)", sales: 95 },
    { id: "2", name: "Fresh Avocados (Pack of 4)", sales: 80 },
  ],
  salesByCategory: [
    { category: "dairy", sales: 3500 },
    { category: "oils", sales: 2800 },
    { category: "fruits", sales: 2200 },
    { category: "meat", sales: 1800 },
  ],
  recentOrders: [
    { id: "ORD-001", date: "2023-05-15", total: 35.75, status: "delivered" },
    { id: "ORD-002", date: "2023-05-14", total: 42.99, status: "processing" },
    { id: "ORD-003", date: "2023-05-13", total: 18.5, status: "delivered" },
  ],
  topProducts: [
    { id: "1", name: "Olive Oil Extra Virgin", views: 520, clicks: 180, conversions: 45 },
    { id: "5", name: "Organic Milk (1L)", views: 480, clicks: 150, conversions: 38 },
    { id: "2", name: "Fresh Avocados (Pack of 4)", views: 420, clicks: 130, conversions: 32 },
  ],
  recentActivity: [
    { id: 1, type: "view", product: "Olive Oil Extra Virgin", date: "2023-05-15", count: 45 },
    { id: 2, type: "purchase", product: "Fresh Avocados (Pack of 4)", date: "2023-05-14", count: 12 },
    { id: 3, type: "click", product: "Serrano Ham (100g)", date: "2023-05-13", count: 28 },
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
  customerDemographics: {
    age: [
      { group: "18-24", percentage: 15 },
      { group: "25-34", percentage: 32 },
      { group: "35-44", percentage: 28 },
      { group: "45-54", percentage: 18 },
      { group: "55+", percentage: 7 },
    ],
    frequency: [
      { frequency: "Daily", percentage: 5 },
      { frequency: "Weekly", percentage: 45 },
      { frequency: "Bi-weekly", percentage: 30 },
      { frequency: "Monthly", percentage: 15 },
      { frequency: "Rarely", percentage: 5 },
    ],
    behavior: {
      averageTimeViewing: "1m 45s",
      comparisonRate: 68,
      addToListRate: 23,
    },
  },
  geographicData: [
    { region: "Madrid", customers: 3245, views: 12500, adds: 2800, conversion: 22.4 },
    { region: "Barcelona", customers: 2890, views: 10200, adds: 2350, conversion: 23.0 },
    { region: "Valencia", customers: 1560, views: 6800, adds: 1420, conversion: 20.9 },
    { region: "Seville", customers: 1240, views: 5400, adds: 1050, conversion: 19.4 },
    { region: "Bilbao", customers: 980, views: 4200, adds: 950, conversion: 22.6 },
  ],
}

// Mock data for ads
const mockAds = [
  {
    id: "1",
    title: "Top Banner Ad",
    description: "Shown at the top of homepage",
    location: "top_banner",
    image: "/placeholder.svg?height=200&width=600",
    status: "active",
    duration: "May 10 - Jun 10, 2023",
    views: 1245,
    clicks: 87,
    ctr: 6.99,
  },
  {
    id: "2",
    title: "Mid Deals Banner",
    description: "Shown in the deals section",
    location: "mid_deals",
    image: "/placeholder.svg?height=200&width=600",
    status: "active",
    duration: "May 15 - Jun 15, 2023",
    views: 985,
    clicks: 52,
    ctr: 5.28,
  },
]

export default function MarketplaceAdminPage() {
  const [store, setStore] = useState(mockStore)
  const [products, setProducts] = useState(mockProducts)
  const [promotions, setPromotions] = useState(mockPromotions)
  const [analytics, setAnalytics] = useState(mockAnalytics)
  const [ads, setAds] = useState(mockAds)
  const [searchQuery, setSearchQuery] = useState("")
  const [editingStore, setEditingStore] = useState(false)
  const [editedStore, setEditedStore] = useState(mockStore)
  const [selectedProduct, setSelectedProduct] = useState<any>(null)
  const [selectedPromotion, setSelectedPromotion] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [dateRange, setDateRange] = useState({ from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), to: new Date() })
  const [comparisonPeriod, setComparisonPeriod] = useState("previous_period")
  const { toast } = useToast()
  const router = useRouter()

  const filteredProducts = products.filter((product) => product.name.toLowerCase().includes(searchQuery.toLowerCase()))

  const handleStoreUpdate = () => {
    setStore(editedStore)
    setEditingStore(false)
    toast({
      title: "Store updated",
      description: "Your store information has been updated successfully.",
    })
  }

  const handleProductUpdate = (updatedProduct: any) => {
    setProducts(products.map((p) => (p.id === updatedProduct.id ? updatedProduct : p)))
    setSelectedProduct(null)
    toast({
      title: "Product updated",
      description: `${updatedProduct.name} has been updated successfully.`,
    })
  }

  const handleProductDelete = (productId: string) => {
    setProducts(products.filter((p) => p.id !== productId))
    toast({
      title: "Product deleted",
      description: "The product has been deleted successfully.",
    })
  }

  const handlePromotionUpdate = (updatedPromotion: any) => {
    setPromotions(promotions.map((p) => (p.id === updatedPromotion.id ? updatedPromotion : p)))
    setSelectedPromotion(null)
    toast({
      title: "Promotion updated",
      description: `${updatedPromotion.title} has been updated successfully.`,
    })
  }

  const handlePromotionDelete = (promotionId: string) => {
    setPromotions(promotions.filter((p) => p.id !== promotionId))
    toast({
      title: "Promotion deleted",
      description: "The promotion has been deleted successfully.",
    })
  }

  const handleRefreshData = () => {
    setIsLoading(true)
    setTimeout(() => {
      setIsLoading(false)
      toast({
        title: "Data refreshed",
        description: "Your analytics data has been updated with the latest information.",
      })
    }, 1500)
  }

  const handleExportData = () => {
    toast({
      title: "Exporting data",
      description: "Your data export has started and will be emailed to you shortly.",
    })
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">Marketplace Management</h1>
            <p className="text-muted-foreground">Manage your store, products, and promotions</p>
          </div>
          <div className="flex gap-2">
            <Link href={`/supermarket/${store.id}`}>
              <Button variant="outline">
                <Store className="mr-2 h-4 w-4" />
                View Store
              </Button>
            </Link>
          </div>
        </div>

        <Tabs defaultValue="store" className="mb-8">
          <TabsList className="grid grid-cols-1 md:grid-cols-5 mb-4">
            <TabsTrigger value="store">
              <Store className="mr-2 h-4 w-4" />
              Store
            </TabsTrigger>
            <TabsTrigger value="products">
              <Package className="mr-2 h-4 w-4" />
              Products
            </TabsTrigger>
            <TabsTrigger value="promotions">
              <Tag className="mr-2 h-4 w-4" />
              Promotions
            </TabsTrigger>
            <TabsTrigger value="ads">
              <DollarSign className="mr-2 h-4 w-4" />
              Ads
            </TabsTrigger>
            <TabsTrigger value="analytics">
              <BarChart className="mr-2 h-4 w-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="store">
            <Card>
              <CardHeader>
                <CardTitle>Store Information</CardTitle>
                <CardDescription>Manage your store details and settings</CardDescription>
              </CardHeader>
              <CardContent>
                {editingStore ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="store-name">Store Name</Label>
                        <Input
                          id="store-name"
                          value={editedStore.name}
                          onChange={(e) => setEditedStore({ ...editedStore, name: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="store-email">Email</Label>
                        <Input
                          id="store-email"
                          type="email"
                          value={editedStore.email}
                          onChange={(e) => setEditedStore({ ...editedStore, email: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="store-phone">Phone</Label>
                        <Input
                          id="store-phone"
                          value={editedStore.phone}
                          onChange={(e) => setEditedStore({ ...editedStore, phone: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="store-website">Website</Label>
                        <Input
                          id="store-website"
                          value={editedStore.website}
                          onChange={(e) => setEditedStore({ ...editedStore, website: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="store-address">Address</Label>
                        <Input
                          id="store-address"
                          value={editedStore.address}
                          onChange={(e) => setEditedStore({ ...editedStore, address: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="store-hours">Opening Hours</Label>
                        <Input
                          id="store-hours"
                          value={editedStore.openHours}
                          onChange={(e) => setEditedStore({ ...editedStore, openHours: e.target.value })}
                        />
                      </div>
                      <div className="col-span-2">
                        <Label htmlFor="store-description">Description</Label>
                        <Textarea
                          id="store-description"
                          value={editedStore.description}
                          onChange={(e) => setEditedStore({ ...editedStore, description: e.target.value })}
                          rows={4}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="store-logo">Logo</Label>
                        <div className="mt-2 flex items-center gap-4">
                          <div className="relative h-20 w-20 rounded-lg overflow-hidden border">
                            <Image
                              src={editedStore.logo || "/placeholder.svg"}
                              alt="Store logo"
                              fill
                              className="object-cover"
                            />
                          </div>
                          <Button variant="outline">
                            <Upload className="mr-2 h-4 w-4" />
                            Upload Logo
                          </Button>
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="store-banner">Banner</Label>
                        <div className="mt-2 flex items-center gap-4">
                          <div className="relative h-20 w-40 rounded-lg overflow-hidden border">
                            <Image
                              src={editedStore.banner || "/placeholder.svg"}
                              alt="Store banner"
                              fill
                              className="object-cover"
                            />
                          </div>
                          <Button variant="outline">
                            <Upload className="mr-2 h-4 w-4" />
                            Upload Banner
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="flex flex-col md:flex-row gap-6">
                      <div className="relative h-40 w-40 rounded-lg overflow-hidden border">
                        <Image src={store.logo || "/placeholder.svg"} alt="Store logo" fill className="object-cover" />
                      </div>
                      <div className="flex-1">
                        <h2 className="text-2xl font-bold">{store.name}</h2>
                        <p className="text-muted-foreground mt-2">{store.description}</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                          <div>
                            <p className="text-sm font-medium">Address</p>
                            <p className="text-sm text-muted-foreground">{store.address}</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium">Opening Hours</p>
                            <p className="text-sm text-muted-foreground">{store.openHours}</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium">Phone</p>
                            <p className="text-sm text-muted-foreground">{store.phone}</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium">Email</p>
                            <p className="text-sm text-muted-foreground">{store.email}</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium">Website</p>
                            <p className="text-sm text-muted-foreground">{store.website}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-medium mb-2">Store Banner</h3>
                      <div className="relative h-40 w-full rounded-lg overflow-hidden border">
                        <Image
                          src={store.banner || "/placeholder.svg"}
                          alt="Store banner"
                          fill
                          className="object-cover"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
              <CardFooter className="flex justify-end gap-2">
                {editingStore ? (
                  <>
                    <Button variant="outline" onClick={() => setEditingStore(false)}>
                      Cancel
                    </Button>
                    <Button className="bg-green-600 hover:bg-green-700" onClick={handleStoreUpdate}>
                      <Save className="mr-2 h-4 w-4" />
                      Save Changes
                    </Button>
                  </>
                ) : (
                  <Button onClick={() => setEditingStore(true)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Store
                  </Button>
                )}
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="products">
            <div className="flex justify-between items-center mb-4">
              <div className="relative w-full max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="bg-green-600 hover:bg-green-700">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Product
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Product</DialogTitle>
                    <DialogDescription>Fill in the details to add a new product to your store</DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="product-name">Product Name</Label>
                        <Input id="product-name" placeholder="Enter product name" />
                      </div>
                      <div>
                        <Label htmlFor="product-category">Category</Label>
                        <Input id="product-category" placeholder="Enter category" />
                      </div>
                      <div>
                        <Label htmlFor="product-price">Price (€)</Label>
                        <Input id="product-price" type="number" placeholder="0.00" />
                      </div>
                      <div>
                        <Label htmlFor="product-original-price">Original Price (€)</Label>
                        <Input id="product-original-price" type="number" placeholder="0.00" />
                      </div>
                      <div>
                        <Label htmlFor="product-sku">SKU</Label>
                        <Input id="product-sku" placeholder="Enter SKU" />
                      </div>
                      <div>
                        <Label htmlFor="product-barcode">Barcode</Label>
                        <Input id="product-barcode" placeholder="Enter barcode" />
                      </div>
                      <div>
                        <Label htmlFor="product-stock">Stock</Label>
                        <Input id="product-stock" type="number" placeholder="0" />
                      </div>
                      <div>
                        <Label htmlFor="product-image">Image</Label>
                        <Button variant="outline" className="w-full">
                          <Upload className="mr-2 h-4 w-4" />
                          Upload Image
                        </Button>
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button className="bg-green-600 hover:bg-green-700">Add Product</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map((product) => (
                <Card key={product.id}>
                  <CardContent className="p-0">
                    <div className="relative h-40 w-full">
                      <Image
                        src={product.image || "/placeholder.svg"}
                        alt={product.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-medium text-lg mb-1">{product.name}</h3>
                      <div className="flex justify-between items-center mb-2">
                        <div>
                          <span className="font-bold text-green-600">€{product.price.toFixed(2)}</span>
                          {product.originalPrice && (
                            <span className="text-sm text-muted-foreground line-through ml-2">
                              €{product.originalPrice.toFixed(2)}
                            </span>
                          )}
                        </div>
                        <Badge>{product.category}</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground mb-4">
                        <div>
                          <span className="font-medium">SKU:</span> {product.sku}
                        </div>
                        <div>
                          <span className="font-medium">Stock:</span> {product.stock}
                        </div>
                        <div className="col-span-2">
                          <span className="font-medium">Barcode:</span> {product.barcode}
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <Button variant="outline" size="sm" onClick={() => setSelectedProduct(product)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          onClick={() => handleProductDelete(product.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {selectedProduct && (
              <Dialog open={!!selectedProduct} onOpenChange={() => setSelectedProduct(null)}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Edit Product</DialogTitle>
                    <DialogDescription>Update the details of your product</DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="edit-product-name">Product Name</Label>
                        <Input
                          id="edit-product-name"
                          value={selectedProduct.name}
                          onChange={(e) => setSelectedProduct({ ...selectedProduct, name: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-product-category">Category</Label>
                        <Input
                          id="edit-product-category"
                          value={selectedProduct.category}
                          onChange={(e) => setSelectedProduct({ ...selectedProduct, category: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-product-price">Price (€)</Label>
                        <Input
                          id="edit-product-price"
                          type="number"
                          value={selectedProduct.price}
                          onChange={(e) =>
                            setSelectedProduct({
                              ...selectedProduct,
                              price: Number.parseFloat(e.target.value),
                            })
                          }
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-product-original-price">Original Price (€)</Label>
                        <Input
                          id="edit-product-original-price"
                          type="number"
                          value={selectedProduct.originalPrice}
                          onChange={(e) =>
                            setSelectedProduct({
                              ...selectedProduct,
                              originalPrice: Number.parseFloat(e.target.value),
                            })
                          }
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-product-sku">SKU</Label>
                        <Input
                          id="edit-product-sku"
                          value={selectedProduct.sku}
                          onChange={(e) => setSelectedProduct({ ...selectedProduct, sku: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-product-barcode">Barcode</Label>
                        <Input
                          id="edit-product-barcode"
                          value={selectedProduct.barcode}
                          onChange={(e) => setSelectedProduct({ ...selectedProduct, barcode: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-product-stock">Stock</Label>
                        <Input
                          id="edit-product-stock"
                          type="number"
                          value={selectedProduct.stock}
                          onChange={(e) =>
                            setSelectedProduct({
                              ...selectedProduct,
                              stock: Number.parseInt(e.target.value),
                            })
                          }
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-product-image">Image</Label>
                        <div className="mt-2 flex items-center gap-4">
                          <div className="relative h-12 w-12 rounded-lg overflow-hidden border">
                            <Image
                              src={selectedProduct.image || "/placeholder.svg"}
                              alt={selectedProduct.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <Button variant="outline" size="sm">
                            <Upload className="mr-2 h-4 w-4" />
                            Change
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setSelectedProduct(null)}>
                      Cancel
                    </Button>
                    <Button
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => handleProductUpdate(selectedProduct)}
                    >
                      Save Changes
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </TabsContent>

          <TabsContent value="promotions">
            <div className="flex justify-end mb-4">
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="bg-green-600 hover:bg-green-700">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Promotion
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Promotion</DialogTitle>
                    <DialogDescription>Create a new promotion for your products</DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div>
                      <Label htmlFor="promotion-title">Title</Label>
                      <Input id="promotion-title" placeholder="Enter promotion title" />
                    </div>
                    <div>
                      <Label htmlFor="promotion-description">Description</Label>
                      <Textarea id="promotion-description" placeholder="Enter promotion description" rows={3} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="promotion-start-date">Start Date</Label>
                        <Input id="promotion-start-date" type="date" />
                      </div>
                      <div>
                        <Label htmlFor="promotion-end-date">End Date</Label>
                        <Input id="promotion-end-date" type="date" />
                      </div>
                      <div>
                        <Label htmlFor="promotion-discount">Discount (%)</Label>
                        <Input id="promotion-discount" type="number" placeholder="0" />
                      </div>
                      <div>
                        <Label htmlFor="promotion-active">Status</Label>
                        <select id="promotion-active" className="w-full p-2 border rounded-md">
                          <option value="true">Active</option>
                          <option value="false">Inactive</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="promotion-products">Products</Label>
                      <select id="promotion-products" className="w-full p-2 border rounded-md" multiple>
                        {products.map((product) => (
                          <option key={product.id} value={product.id}>
                            {product.name}
                          </option>
                        ))}
                      </select>
                      <p className="text-xs text-muted-foreground mt-1">
                        Hold Ctrl (or Cmd) to select multiple products
                      </p>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button className="bg-green-600 hover:bg-green-700">Add Promotion</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <div className="space-y-4">
              {promotions.map((promotion) => (
                <Card key={promotion.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>{promotion.title}</CardTitle>
                        <CardDescription>{promotion.description}</CardDescription>
                      </div>
                      <Badge
                        className={
                          promotion.active
                            ? "bg-green-100 text-green-700 hover:bg-green-200"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }
                      >
                        {promotion.active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div>
                        <p className="text-sm font-medium">Discount</p>
                        <p className="text-lg font-bold text-green-600">{promotion.discountPercentage}%</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Duration</p>
                        <p className="text-sm text-muted-foreground">
                          {promotion.startDate} to {promotion.endDate}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Products</p>
                        <p className="text-sm text-muted-foreground">{promotion.products.length} products included</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                      {promotion.products.map((productId) => {
                        const product = products.find((p) => p.id === productId)
                        return product ? (
                          <Badge key={productId} variant="outline">
                            {product.name}
                          </Badge>
                        ) : null
                      })}
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={() => setSelectedPromotion(promotion)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      onClick={() => handlePromotionDelete(promotion.id)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>

            {selectedPromotion && (
              <Dialog open={!!selectedPromotion} onOpenChange={() => setSelectedPromotion(null)}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Edit Promotion</DialogTitle>
                    <DialogDescription>Update the details of your promotion</DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div>
                      <Label htmlFor="edit-promotion-title">Title</Label>
                      <Input
                        id="edit-promotion-title"
                        value={selectedPromotion.title}
                        onChange={(e) => setSelectedPromotion({ ...selectedPromotion, title: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-promotion-description">Description</Label>
                      <Textarea
                        id="edit-promotion-description"
                        value={selectedPromotion.description}
                        onChange={(e) =>
                          setSelectedPromotion({
                            ...selectedPromotion,
                            description: e.target.value,
                          })
                        }
                        rows={3}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="edit-promotion-start-date">Start Date</Label>
                        <Input
                          id="edit-promotion-start-date"
                          type="date"
                          value={selectedPromotion.startDate}
                          onChange={(e) =>
                            setSelectedPromotion({
                              ...selectedPromotion,
                              startDate: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-promotion-end-date">End Date</Label>
                        <Input
                          id="edit-promotion-end-date"
                          type="date"
                          value={selectedPromotion.endDate}
                          onChange={(e) =>
                            setSelectedPromotion({
                              ...selectedPromotion,
                              endDate: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-promotion-discount">Discount (%)</Label>
                        <Input
                          id="edit-promotion-discount"
                          type="number"
                          value={selectedPromotion.discountPercentage}
                          onChange={(e) =>
                            setSelectedPromotion({
                              ...selectedPromotion,
                              discountPercentage: Number.parseInt(e.target.value),
                            })
                          }
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-promotion-active">Status</Label>
                        <select
                          id="edit-promotion-active"
                          className="w-full p-2 border rounded-md"
                          value={selectedPromotion.active.toString()}
                          onChange={(e) =>
                            setSelectedPromotion({
                              ...selectedPromotion,
                              active: e.target.value === "true",
                            })
                          }
                        >
                          <option value="true">Active</option>
                          <option value="false">Inactive</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setSelectedPromotion(null)}>
                      Cancel
                    </Button>
                    <Button
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => handlePromotionUpdate(selectedPromotion)}
                    >
                      Save Changes
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </TabsContent>

          <TabsContent value="ads">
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
              {ads.map((ad) => (
                <Card key={ad.id}>
                  <CardHeader className="pb-0">
                    <CardTitle className="text-lg font-medium">{ad.title}</CardTitle>
                    <CardDescription>{ad.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="relative h-32 w-full rounded-lg overflow-hidden border mb-4">
                      <Image src={ad.image || "/placeholder.svg"} alt={ad.title} fill className="object-cover" />
                      <div className="absolute top-2 right-2">
                        <Badge variant="outline" className="bg-white/80">
                          {ad.status}
                        </Badge>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Duration</span>
                        <span className="text-sm">{ad.duration}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Views</span>
                        <span className="text-sm">{ad.views.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Clicks</span>
                        <span className="text-sm">{ad.clicks}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">CTR</span>
                        <span className="text-sm">{ad.ctr}%</span>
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
              ))}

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

            <Card className="mt-6">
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

          <TabsContent value="analytics">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
              <div>
                <h1 className="text-2xl font-bold">Analytics Dashboard</h1>
                <p className="text-muted-foreground">Track performance metrics and gain insights about your products</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Select value={comparisonPeriod} onValueChange={setComparisonPeriod}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Compare to" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Compare to</SelectLabel>
                      <SelectItem value="previous_period">Previous Period</SelectItem>
                      <SelectItem value="previous_year">Previous Year</SelectItem>
                      <SelectItem value="no_comparison">No Comparison</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>

                <Button variant="outline" size="icon" onClick={handleRefreshData}>
                  <RefreshCw className="h-4 w-4" />
                  <span className="sr-only">Refresh data</span>
                </Button>

                <Button variant="outline" onClick={handleExportData}>
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>
              </div>
            </div>

            <Tabs defaultValue="overview" className="space-y-8">
              <div className="flex justify-between items-center">
                <TabsList className="grid grid-cols-5">
                  <TabsTrigger value="overview" className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" />
                    <span className="hidden sm:inline">Overview</span>
                  </TabsTrigger>
                  <TabsTrigger value="products" className="flex items-center gap-2">
                    <LineChart className="h-4 w-4" />
                    <span className="hidden sm:inline">Products</span>
                  </TabsTrigger>
                  <TabsTrigger value="customers" className="flex items-center gap-2">
                    <PieChart className="h-4 w-4" />
                    <span className="hidden sm:inline">Customers</span>
                  </TabsTrigger>
                  <TabsTrigger value="geography" className="flex items-center gap-2">
                    <span className="hidden sm:inline">Geography</span>
                  </TabsTrigger>
                  <TabsTrigger value="competitors" className="flex items-center gap-2">
                    <span className="hidden sm:inline">Competitors</span>
                  </TabsTrigger>
                </TabsList>

                <Button variant="outline" size="sm">
                  <Filter className="mr-2 h-4 w-4" />
                  Filters
                </Button>
              </div>

              <TabsContent value="overview" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Total Views</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{analytics.totalViews.toLocaleString()}</div>
                      <div className="flex items-center text-xs text-green-600">
                        <ArrowUpRight className="mr-1 h-3 w-3" />
                        12% from previous period
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Price Comparisons</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{analytics.totalClicks.toLocaleString()}</div>
                      <div className="flex items-center text-xs text-green-600">
                        <ArrowUpRight className="mr-1 h-3 w-3" />
                        8.2% from previous period
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{analytics.conversionRate}%</div>
                      <div className="flex items-center text-xs text-green-600">
                        <ArrowUpRight className="mr-1 h-3 w-3" />
                        4.1% from previous period
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">€{analytics.revenue.toFixed(2)}</div>
                      <div className="flex items-center text-xs text-red-600">
                        <ArrowDownRight className="mr-1 h-3 w-3" />
                        2.4% from previous period
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <Card className="lg:col-span-2">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle>Sales Performance</CardTitle>
                          <CardDescription>Daily product views and list additions</CardDescription>
                        </div>
                        <Select defaultValue="30days">
                          <SelectTrigger className="w-[130px]">
                            <SelectValue placeholder="Select period" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="7days">Last 7 days</SelectItem>
                            <SelectItem value="30days">Last 30 days</SelectItem>
                            <SelectItem value="90days">Last 90 days</SelectItem>
                            <SelectItem value="year">Last year</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-4">
                      {isLoading ? (
                        <div className="w-full h-[300px] flex items-center justify-center">
                          <Skeleton className="h-[300px] w-full" />
                        </div>
                      ) : (
                        <div className="h-[300px] w-full bg-muted rounded-lg flex items-center justify-center">
                          <p className="text-muted-foreground">Sales Performance Chart</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Top Products</CardTitle>
                      <CardDescription>Best performing products by views</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {isLoading ? (
                        <div className="space-y-4">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className="flex items-center gap-4">
                              <Skeleton className="h-10 w-10 rounded-md" />
                              <div className="space-y-2">
                                <Skeleton className="h-4 w-[200px]" />
                                <Skeleton className="h-4 w-[160px]" />
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {analytics.topProducts.map((product, index) => (
                            <div key={product.id} className="flex items-center gap-4">
                              <div className="flex items-center justify-center h-10 w-10 rounded-md bg-muted font-bold text-muted-foreground">
                                {index + 1}
                              </div>
                              <div className="flex-1">
                                <div className="font-medium">{product.name}</div>
                                <div className="text-sm text-muted-foreground">
                                  {product.views.toLocaleString()} views
                                </div>
                              </div>
                              <div className="text-green-600">
                                <div className="flex items-center">
                                  <ArrowUpRight className="mr-1 h-4 w-4" />
                                  {product.conversions}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                    <CardFooter>
                      <Button variant="outline" className="w-full">
                        View All Products
                      </Button>
                    </CardFooter>
                  </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Competitor Price Analysis</CardTitle>
                      <CardDescription>How your prices compare to competitors</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {isLoading ? (
                        <Skeleton className="h-[250px] w-full" />
                      ) : (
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
                      )}
                    </CardContent>
                    <CardFooter>
                      <Button variant="outline" className="w-full">
                        View Detailed Comparison
                      </Button>
                    </CardFooter>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Customer Insights</CardTitle>
                      <CardDescription>User behavior and demographics</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {isLoading ? (
                        <Skeleton className="h-[250px] w-full" />
                      ) : (
                        <div className="space-y-4">
                          <h3 className="font-medium">Age Distribution</h3>
                          {analytics.customerDemographics.age.map((item) => (
                            <div key={item.group}>
                              <div className="flex justify-between items-center mb-1">
                                <div className="font-medium">{item.group}</div>
                                <div className="font-bold">{item.percentage}%</div>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2.5">
                                <div
                                  className="bg-primary h-2.5 rounded-full"
                                  style={{ width: `${item.percentage}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                    <CardFooter>
                      <Button variant="outline" className="w-full">
                        View Customer Details
                      </Button>
                    </CardFooter>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="products" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Product Performance</CardTitle>
                    <CardDescription>Detailed metrics for all your products</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {isLoading ? (
                      <Skeleton className="h-[500px] w-full" />
                    ) : (
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <div className="relative w-full max-w-sm">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input placeholder="Search products..." className="pl-10" />
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm">
                              <Filter className="mr-2 h-4 w-4" />
                              Filter
                            </Button>
                            <Button variant="outline" size="sm">
                              Export
                            </Button>
                          </div>
                        </div>

                        <div className="border rounded-md overflow-hidden">
                          <table className="w-full">
                            <thead>
                              <tr className="bg-muted">
                                <th className="text-left p-3 font-medium">Product</th>
                                <th className="text-left p-3 font-medium">Category</th>
                                <th className="text-right p-3 font-medium">Views</th>
                                <th className="text-right p-3 font-medium">Comparisons</th>
                                <th className="text-right p-3 font-medium">List Adds</th>
                                <th className="text-right p-3 font-medium">Conversion</th>
                                <th className="text-left p-3 font-medium">Price Position</th>
                                <th className="text-left p-3 font-medium">Trend</th>
                              </tr>
                            </thead>
                            <tbody>
                              {products.map((product) => (
                                <tr key={product.id} className="border-t hover:bg-muted/50">
                                  <td className="p-3 font-medium">{product.name}</td>
                                  <td className="p-3">{product.category}</td>
                                  <td className="p-3 text-right">1,245</td>
                                  <td className="p-3 text-right">876</td>
                                  <td className="p-3 text-right">324</td>
                                  <td className="p-3 text-right">26.02%</td>
                                  <td className="p-3">
                                    <Badge className="bg-green-100 text-green-700">Competitive</Badge>
                                  </td>
                                  <td className="p-3">
                                    <Badge className="bg-green-100 text-green-700">↑ Up</Badge>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="customers" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Customer Demographics</CardTitle>
                    <CardDescription>Understand who is viewing and purchasing your products</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {isLoading ? (
                      <Skeleton className="h-[400px] w-full" />
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <h3 className="text-lg font-medium mb-4">Age Distribution</h3>
                          <div className="space-y-4">
                            {analytics.customerDemographics.age.map((age) => (
                              <div key={age.group}>
                                <div className="flex justify-between items-center mb-1">
                                  <div className="font-medium">{age.group}</div>
                                  <div className="font-bold">{age.percentage}%</div>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2.5">
                                  <div
                                    className="bg-primary h-2.5 rounded-full"
                                    style={{ width: `${age.percentage}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h3 className="text-lg font-medium mb-4">Shopping Frequency</h3>
                          <div className="space-y-4">
                            {analytics.customerDemographics.frequency.map((freq) => (
                              <div key={freq.frequency}>
                                <div className="flex justify-between items-center mb-1">
                                  <div className="font-medium">{freq.frequency}</div>
                                  <div className="font-bold">{freq.percentage}%</div>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2.5">
                                  <div
                                    className="bg-primary h-2.5 rounded-full"
                                    style={{ width: `${freq.percentage}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Customer Behavior</CardTitle>
                    <CardDescription>How customers interact with your products</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {isLoading ? (
                      <Skeleton className="h-[300px] w-full" />
                    ) : (
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div className="bg-muted p-4 rounded-lg">
                            <div className="text-sm text-muted-foreground mb-1">Average Time Viewing</div>
                            <div className="text-2xl font-bold">
                              {analytics.customerDemographics.behavior.averageTimeViewing}
                            </div>
                            <div className="text-sm text-green-600 flex items-center mt-1">
                              <ArrowUpRight className="h-3 w-3 mr-1" />
                              12% from last period
                            </div>
                          </div>

                          <div className="bg-muted p-4 rounded-lg">
                            <div className="text-sm text-muted-foreground mb-1">Comparison Rate</div>
                            <div className="text-2xl font-bold">
                              {analytics.customerDemographics.behavior.comparisonRate}%
                            </div>
                            <div className="text-sm text-green-600 flex items-center mt-1">
                              <ArrowUpRight className="h-3 w-3 mr-1" />
                              5% from last period
                            </div>
                          </div>

                          <div className="bg-muted p-4 rounded-lg">
                            <div className="text-sm text-muted-foreground mb-1">Add to List Rate</div>
                            <div className="text-2xl font-bold">
                              {analytics.customerDemographics.behavior.addToListRate}%
                            </div>
                            <div className="text-sm text-red-600 flex items-center mt-1">
                              <ArrowDownRight className="h-3 w-3 mr-1" />
                              2% from last period
                            </div>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-lg font-medium mb-4">Customer Journey</h3>
                          <div className="relative">
                            <div className="flex justify-between mb-2">
                              <div className="text-center">
                                <div className="font-medium">Product View</div>
                                <div className="text-2xl font-bold">100%</div>
                              </div>
                              <div className="text-center">
                                <div className="font-medium">Price Compare</div>
                                <div className="text-2xl font-bold">68%</div>
                              </div>
                              <div className="text-center">
                                <div className="font-medium">Add to List</div>
                                <div className="text-2xl font-bold">23%</div>
                              </div>
                              <div className="text-center">
                                <div className="font-medium">Purchase</div>
                                <div className="text-2xl font-bold">12%</div>
                              </div>
                            </div>

                            <div className="relative h-4 bg-muted rounded-full overflow-hidden">
                              <div className="absolute top-0 left-0 h-full bg-primary" style={{ width: "100%" }}></div>
                              <div
                                className="absolute top-0 left-0 h-full bg-primary-dark"
                                style={{ width: "68%" }}
                              ></div>
                              <div className="absolute top-0 left-0 h-full bg-accent" style={{ width: "23%" }}></div>
                              <div className="absolute top-0 left-0 h-full bg-green-500" style={{ width: "12%" }}></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="geography" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Geographic Distribution</CardTitle>
                    <CardDescription>Where your customers are located</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {isLoading ? (
                      <Skeleton className="h-[500px] w-full" />
                    ) : (
                      <div className="space-y-6">
                        <div className="flex justify-between items-center mb-4">
                          <Select defaultValue="all">
                            <SelectTrigger className="w-[180px]">
                              <SelectValue placeholder="Select region" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Regions</SelectItem>
                              <SelectItem value="north">Northern Spain</SelectItem>
                              <SelectItem value="central">Central Spain</SelectItem>
                              <SelectItem value="east">Eastern Spain</SelectItem>
                              <SelectItem value="south">Southern Spain</SelectItem>
                              <SelectItem value="islands">Islands</SelectItem>
                            </SelectContent>
                          </Select>

                          <div className="flex gap-2">
                            <Button variant="outline" size="sm">
                              Map View
                            </Button>
                            <Button variant="outline" size="sm">
                              Table View
                            </Button>
                          </div>
                        </div>

                        <div className="border rounded-md overflow-hidden">
                          <table className="w-full">
                            <thead>
                              <tr className="bg-muted/50">
                                <th className="text-left p-3 font-medium">Region</th>
                                <th className="text-right p-3 font-medium">Customers</th>
                                <th className="text-right p-3 font-medium">Views</th>
                                <th className="text-right p-3 font-medium">List Adds</th>
                                <th className="text-right p-3 font-medium">Conversion</th>
                              </tr>
                            </thead>
                            <tbody>
                              {analytics.geographicData.map((item) => (
                                <tr key={item.region} className="border-b hover:bg-muted/20">
                                  <td className="p-3 font-medium">{item.region}</td>
                                  <td className="p-3 text-right">{item.customers.toLocaleString()}</td>
                                  <td className="p-3 text-right">{item.views.toLocaleString()}</td>
                                  <td className="p-3 text-right">{item.adds.toLocaleString()}</td>
                                  <td className="p-3 text-right">{item.conversion}%</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="competitors" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Competitor Analysis</CardTitle>
                    <CardDescription>How your products compare to competitors</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {isLoading ? (
                      <Skeleton className="h-[500px] w-full" />
                    ) : (
                      <div className="space-y-8">
                        <div>
                          <h3 className="text-lg font-medium mb-4">Price Comparison by Store</h3>
                          <div className="space-y-6">
                            {analytics.priceCompetitors.map((store) => (
                              <div key={store.name}>
                                <div className="flex justify-between items-center mb-2">
                                  <div className="font-medium">{store.name}</div>
                                  <div className="text-sm">
                                    <span className="text-green-600 font-medium">{store.betterPrices} better</span>
                                    {" / "}
                                    <span className="text-red-600 font-medium">{store.worsePrices} worse</span>
                                  </div>
                                </div>
                                <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden flex">
                                  <div
                                    className="bg-green-500 h-full"
                                    style={{
                                      width: `${(store.betterPrices / (store.betterPrices + store.worsePrices)) * 100}%`,
                                    }}
                                  ></div>
                                  <div
                                    className="bg-red-500 h-full"
                                    style={{
                                      width: `${(store.worsePrices / (store.betterPrices + store.worsePrices)) * 100}%`,
                                    }}
                                  ></div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <Separator />

                        <div>
                          <h3 className="text-lg font-medium mb-4">Price Difference by Category</h3>
                          <div className="space-y-4">
                            {[
                              { category: "Fruits & Vegetables", difference: -5.2 },
                              { category: "Dairy & Eggs", difference: 3.8 },
                              { category: "Meat & Seafood", difference: -2.1 },
                              { category: "Bakery", difference: 7.5 },
                              { category: "Oils & Vinegars", difference: 12.3 },
                            ].map((category) => (
                              <div key={category.category}>
                                <div className="flex justify-between items-center mb-1">
                                  <div className="font-medium">{category.category}</div>
                                  <div
                                    className={
                                      category.difference > 0 ? "text-red-600 font-bold" : "text-green-600 font-bold"
                                    }
                                  >
                                    {category.difference > 0 ? "+" : ""}
                                    {category.difference}%
                                  </div>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                                  <div
                                    className={category.difference > 0 ? "bg-red-500 h-2.5" : "bg-green-500 h-2.5"}
                                    style={{ width: `${Math.abs(category.difference) * 5}%` }}
                                  />
                                </div>
                                <div className="text-xs text-muted-foreground mt-1">
                                  {category.difference > 0
                                    ? "Your prices are higher than average"
                                    : "Your prices are lower than average"}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </TabsContent>
        </Tabs>
      </div>
    </ProtectedRoute>
  )
}
