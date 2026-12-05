"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { BarChart3, LineChart, PieChart, ArrowUpRight, ArrowDownRight, Download, Filter, RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { useToast } from "@/components/ui/use-toast"
import { useAuthStore } from "@/lib/auth-store"
import ProtectedRoute from "@/components/protected-route"

import { PartnerOverviewStats } from "@/components/partner/overview-stats"
import { PartnerSalesChart } from "@/components/partner/sales-chart"
import { PartnerProductPerformance } from "@/components/partner/product-performance"
import { PartnerCompetitorAnalysis } from "@/components/partner/competitor-analysis"
import { PartnerCustomerInsights } from "@/components/partner/customer-insights"
import { PartnerGeographicData } from "@/components/partner/geographic-data"
import { PartnerDataTable } from "@/components/partner/data-table"
import { DateRangePicker } from "@/components/partner/date-range-picker"

export default function PartnerAnalyticsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const { user } = useAuthStore()

  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("overview")
  const [dateRange, setDateRange] = useState({ from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), to: new Date() })
  const [comparisonPeriod, setComparisonPeriod] = useState("previous_period")
  const [selectedProducts, setSelectedProducts] = useState<string[]>([])
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])

  // Get tab from URL or default to overview
  useEffect(() => {
    const tab = searchParams.get("tab")
    if (tab && ["overview", "products", "customers", "geography", "competitors"].includes(tab)) {
      setActiveTab(tab)
    }
  }, [searchParams])

  // Simulate loading data
  useEffect(() => {
    setIsLoading(true)
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1200)

    return () => clearTimeout(timer)
  }, [dateRange, comparisonPeriod, selectedProducts, selectedCategories])

  // Update URL when tab changes
  const handleTabChange = (value: string) => {
    setActiveTab(value)
    router.push(`/partner/analytics?tab=${value}`, { scroll: false })
  }

  // Handle data export
  const handleExportData = () => {
    toast({
      title: "Exporting data",
      description: "Your data export has started and will be emailed to you shortly.",
    })
  }

  // Handle data refresh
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

  return (
    <ProtectedRoute>
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <span className="mb-2 inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">Partner workspace</span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Analytics Dashboard</h1>
            <p className="text-muted-foreground">Track performance metrics and gain insights about your products</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <DateRangePicker
              dateRange={dateRange}
              onDateRangeChange={(range) => {
                const from = range.from ?? new Date()
                setDateRange({ from, to: range.to ?? from })
              }}
            />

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

        <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-8">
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
            <PartnerOverviewStats isLoading={isLoading} dateRange={dateRange} />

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
                    <PartnerSalesChart height={300} />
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
                      {[
                        { id: "1", name: "Organic Bananas", views: 1245, change: 12.5 },
                        { id: "2", name: "Extra Virgin Olive Oil", views: 987, change: -3.2 },
                        { id: "3", name: "Free Range Eggs (Dozen)", views: 876, change: 5.7 },
                        { id: "4", name: "Whole Grain Bread", views: 754, change: 8.1 },
                        { id: "5", name: "Grass-Fed Ground Beef", views: 621, change: -1.4 },
                      ].map((product, index) => (
                        <div key={product.id} className="flex items-center gap-4">
                          <div className="flex items-center justify-center h-10 w-10 rounded-md bg-muted font-bold text-muted-foreground">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <div className="font-medium">{product.name}</div>
                            <div className="text-sm text-muted-foreground">{product.views.toLocaleString()} views</div>
                          </div>
                          <div className={product.change >= 0 ? "text-green-600" : "text-red-600"}>
                            <div className="flex items-center">
                              {product.change >= 0 ? (
                                <ArrowUpRight className="mr-1 h-4 w-4" />
                              ) : (
                                <ArrowDownRight className="mr-1 h-4 w-4" />
                              )}
                              {Math.abs(product.change)}%
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
                <CardFooter>
                  <Button variant="outline" className="w-full" onClick={() => handleTabChange("products")}>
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
                  {isLoading ? <Skeleton className="h-[250px] w-full" /> : <PartnerCompetitorAnalysis height={250} />}
                </CardContent>
                <CardFooter>
                  <Button variant="outline" className="w-full" onClick={() => handleTabChange("competitors")}>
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
                  {isLoading ? <Skeleton className="h-[250px] w-full" /> : <PartnerCustomerInsights height={250} />}
                </CardContent>
                <CardFooter>
                  <Button variant="outline" className="w-full" onClick={() => handleTabChange("customers")}>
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
                {isLoading ? <Skeleton className="h-[500px] w-full" /> : <PartnerProductPerformance />}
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
                        {[
                          { group: "18-24", percentage: 15 },
                          { group: "25-34", percentage: 32 },
                          { group: "35-44", percentage: 28 },
                          { group: "45-54", percentage: 18 },
                          { group: "55+", percentage: 7 },
                        ].map((age) => (
                          <div key={age.group}>
                            <div className="flex justify-between items-center mb-1">
                              <div className="font-medium">{age.group}</div>
                              <div className="font-bold">{age.percentage}%</div>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2.5">
                              <div className="bg-primary h-2.5 rounded-full" style={{ width: `${age.percentage}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-medium mb-4">Shopping Frequency</h3>
                      <div className="space-y-4">
                        {[
                          { frequency: "Daily", percentage: 5 },
                          { frequency: "Weekly", percentage: 45 },
                          { frequency: "Bi-weekly", percentage: 30 },
                          { frequency: "Monthly", percentage: 15 },
                          { frequency: "Rarely", percentage: 5 },
                        ].map((freq) => (
                          <div key={freq.frequency}>
                            <div className="flex justify-between items-center mb-1">
                              <div className="font-medium">{freq.frequency}</div>
                              <div className="font-bold">{freq.percentage}%</div>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2.5">
                              <div className="bg-primary h-2.5 rounded-full" style={{ width: `${freq.percentage}%` }} />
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
                        <div className="text-2xl font-bold">1m 45s</div>
                        <div className="text-sm text-green-600 flex items-center mt-1">
                          <ArrowUpRight className="h-3 w-3 mr-1" />
                          12% from last period
                        </div>
                      </div>

                      <div className="bg-muted p-4 rounded-lg">
                        <div className="text-sm text-muted-foreground mb-1">Comparison Rate</div>
                        <div className="text-2xl font-bold">68%</div>
                        <div className="text-sm text-green-600 flex items-center mt-1">
                          <ArrowUpRight className="h-3 w-3 mr-1" />
                          5% from last period
                        </div>
                      </div>

                      <div className="bg-muted p-4 rounded-lg">
                        <div className="text-sm text-muted-foreground mb-1">Add to List Rate</div>
                        <div className="text-2xl font-bold">23%</div>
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
                          <div className="absolute top-0 left-0 h-full bg-primary-dark" style={{ width: "68%" }}></div>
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
                {isLoading ? <Skeleton className="h-[500px] w-full" /> : <PartnerGeographicData />}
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
                        {[
                          { store: "Mercadona", betterPrice: 12, samePrice: 8, worsePrice: 18 },
                          { store: "Carrefour", betterPrice: 15, samePrice: 10, worsePrice: 15 },
                          { store: "Lidl", betterPrice: 20, samePrice: 12, worsePrice: 10 },
                          { store: "Dia", betterPrice: 8, samePrice: 6, worsePrice: 22 },
                          { store: "Aldi", betterPrice: 16, samePrice: 9, worsePrice: 14 },
                        ].map((store) => (
                          <div key={store.store}>
                            <div className="flex justify-between items-center mb-2">
                              <div className="font-medium">{store.store}</div>
                              <div className="text-sm">
                                <span className="text-green-600 font-medium">{store.betterPrice} better</span>
                                {" / "}
                                <span className="text-gray-600 font-medium">{store.samePrice} same</span>
                                {" / "}
                                <span className="text-red-600 font-medium">{store.worsePrice} worse</span>
                              </div>
                            </div>
                            <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden flex">
                              <div
                                className="bg-green-500 h-full"
                                style={{
                                  width: `${(store.betterPrice / (store.betterPrice + store.samePrice + store.worsePrice)) * 100}%`,
                                }}
                              ></div>
                              <div
                                className="bg-gray-400 h-full"
                                style={{
                                  width: `${(store.samePrice / (store.betterPrice + store.samePrice + store.worsePrice)) * 100}%`,
                                }}
                              ></div>
                              <div
                                className="bg-red-500 h-full"
                                style={{
                                  width: `${(store.worsePrice / (store.betterPrice + store.samePrice + store.worsePrice)) * 100}%`,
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

                    <Separator />

                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-medium">Detailed Product Comparison</h3>
                        <Button variant="outline" size="sm">
                          <Filter className="mr-2 h-4 w-4" />
                          Filter Products
                        </Button>
                      </div>

                      <PartnerDataTable />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </ProtectedRoute>
  )
}
