"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, TrendingUp, Calendar, DollarSign, BarChart2, PieChart } from "lucide-react"
import { format, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from "date-fns"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import ProtectedRoute from "@/components/protected-route"

// Mock data for savings statistics
const mockSavingsData = {
  daily: [
    { date: subDays(new Date(), 6).toISOString(), savings: 2.35 },
    { date: subDays(new Date(), 5).toISOString(), savings: 1.87 },
    { date: subDays(new Date(), 4).toISOString(), savings: 3.42 },
    { date: subDays(new Date(), 3).toISOString(), savings: 0.95 },
    { date: subDays(new Date(), 2).toISOString(), savings: 2.18 },
    { date: subDays(new Date(), 1).toISOString(), savings: 4.56 },
    { date: new Date().toISOString(), savings: 3.21 },
  ],
  weekly: [
    { week: "Week 1", savings: 12.45 },
    { week: "Week 2", savings: 15.78 },
    { week: "Week 3", savings: 9.32 },
    { week: "Week 4", savings: 18.65 },
  ],
  monthly: [
    { month: "January", savings: 45.67 },
    { month: "February", savings: 52.34 },
    { month: "March", savings: 38.91 },
    { month: "April", savings: 61.25 },
    { month: "May", savings: 49.78 },
  ],
  categories: [
    { category: "Dairy", savings: 15.45 },
    { category: "Meat", savings: 23.78 },
    { category: "Fruits & Vegetables", savings: 18.92 },
    { category: "Bakery", savings: 7.35 },
    { category: "Beverages", savings: 12.67 },
  ],
  stores: [
    { store: "Mercadona", savings: 28.45 },
    { store: "Lidl", savings: 19.78 },
    { store: "Carrefour", savings: 15.92 },
    { store: "Dia", savings: 12.35 },
    { store: "Alcampo", savings: 9.67 },
  ],
}

export default function StatisticsPage() {
  const [period, setPeriod] = useState("daily")

  // Calculate total savings
  const totalDailySavings = mockSavingsData.daily.reduce((total, day) => total + day.savings, 0)
  const totalWeeklySavings = mockSavingsData.weekly.reduce((total, week) => total + week.savings, 0)
  const totalMonthlySavings = mockSavingsData.monthly.reduce((total, month) => total + month.savings, 0)

  // Format date ranges
  const dailyRange = `${format(subDays(new Date(), 6), "MMM d")} - ${format(new Date(), "MMM d, yyyy")}`
  const weeklyRange = `${format(startOfWeek(subDays(new Date(), 28)), "MMM d")} - ${format(
    endOfWeek(new Date()),
    "MMM d, yyyy",
  )}`
  const monthlyRange = `${format(startOfMonth(subDays(new Date(), 150)), "MMM yyyy")} - ${format(
    endOfMonth(new Date()),
    "MMM yyyy",
  )}`

  return (
    <ProtectedRoute>
      <div className="container mx-auto px-4 py-8">
        <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to home
        </Link>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <TrendingUp className="h-8 w-8 text-green-600" />
              Savings Statistics
            </h1>
            <p className="text-muted-foreground">Track how much you've saved by using Wisely</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Daily Savings</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">€{totalDailySavings.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">{dailyRange}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Weekly Savings</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">€{totalWeeklySavings.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">{weeklyRange}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Monthly Savings</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">€{totalMonthlySavings.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">{monthlyRange}</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="daily" className="mb-8" onValueChange={setPeriod}>
          <TabsList>
            <TabsTrigger value="daily">Daily</TabsTrigger>
            <TabsTrigger value="weekly">Weekly</TabsTrigger>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
          </TabsList>

          <TabsContent value="daily" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Daily Savings</CardTitle>
                <CardDescription>Your savings over the past 7 days</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <div className="flex h-full items-end gap-2">
                    {mockSavingsData.daily.map((day, index) => {
                      const height = (day.savings / Math.max(...mockSavingsData.daily.map((d) => d.savings))) * 100
                      return (
                        <div key={index} className="flex-1 flex flex-col items-center gap-2">
                          <div
                            className="w-full bg-green-600 rounded-t-md transition-all duration-500"
                            style={{ height: `${height}%` }}
                          ></div>
                          <div className="text-xs font-medium">{format(new Date(day.date), "EEE")}</div>
                          <div className="text-xs text-muted-foreground">€{day.savings.toFixed(2)}</div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Savings by Category</CardTitle>
                  <CardDescription>Where you saved the most</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockSavingsData.categories.map((category) => (
                      <div key={category.category}>
                        <div className="flex justify-between items-center mb-1">
                          <div className="font-medium">{category.category}</div>
                          <div className="font-bold">€{category.savings.toFixed(2)}</div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div
                            className="bg-green-600 h-2.5 rounded-full"
                            style={{
                              width: `${(category.savings / mockSavingsData.categories.reduce((total, cat) => total + cat.savings, 0)) * 100}%`,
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
                  <CardTitle>Savings by Store</CardTitle>
                  <CardDescription>Which stores saved you the most</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockSavingsData.stores.map((store) => (
                      <div key={store.store}>
                        <div className="flex justify-between items-center mb-1">
                          <div className="font-medium">{store.store}</div>
                          <div className="font-bold">€{store.savings.toFixed(2)}</div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div
                            className="bg-green-600 h-2.5 rounded-full"
                            style={{
                              width: `${(store.savings / mockSavingsData.stores.reduce((total, s) => total + s.savings, 0)) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="weekly" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Weekly Savings</CardTitle>
                <CardDescription>Your savings over the past 4 weeks</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <div className="flex h-full items-end gap-2">
                    {mockSavingsData.weekly.map((week, index) => {
                      const height = (week.savings / Math.max(...mockSavingsData.weekly.map((w) => w.savings))) * 100
                      return (
                        <div key={index} className="flex-1 flex flex-col items-center gap-2">
                          <div
                            className="w-full bg-green-600 rounded-t-md transition-all duration-500"
                            style={{ height: `${height}%` }}
                          ></div>
                          <div className="text-xs font-medium">{week.week}</div>
                          <div className="text-xs text-muted-foreground">€{week.savings.toFixed(2)}</div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="monthly" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Monthly Savings</CardTitle>
                <CardDescription>Your savings over the past 5 months</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <div className="flex h-full items-end gap-2">
                    {mockSavingsData.monthly.map((month, index) => {
                      const height = (month.savings / Math.max(...mockSavingsData.monthly.map((m) => m.savings))) * 100
                      return (
                        <div key={index} className="flex-1 flex flex-col items-center gap-2">
                          <div
                            className="w-full bg-green-600 rounded-t-md transition-all duration-500"
                            style={{ height: `${height}%` }}
                          ></div>
                          <div className="text-xs font-medium">{month.month}</div>
                          <div className="text-xs text-muted-foreground">€{month.savings.toFixed(2)}</div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Card>
          <CardHeader>
            <CardTitle>Savings Summary</CardTitle>
            <CardDescription>Your total savings since you started using Wisely</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row justify-between items-center gap-8">
              <div className="flex flex-col items-center">
                <DollarSign className="h-12 w-12 text-green-600 mb-2" />
                <div className="text-3xl font-bold">€247.89</div>
                <div className="text-sm text-muted-foreground">Total Savings</div>
              </div>
              <div className="flex flex-col items-center">
                <BarChart2 className="h-12 w-12 text-green-600 mb-2" />
                <div className="text-3xl font-bold">42</div>
                <div className="text-sm text-muted-foreground">Shopping Lists</div>
              </div>
              <div className="flex flex-col items-center">
                <PieChart className="h-12 w-12 text-green-600 mb-2" />
                <div className="text-3xl font-bold">18%</div>
                <div className="text-sm text-muted-foreground">Average Savings</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  )
}
