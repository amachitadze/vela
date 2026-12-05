"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAnalyticsStore } from "@/lib/analytics-store"
import { TrendingUp, Users, DollarSign, Clock, AlertTriangle } from "lucide-react"

export default function AnalyticsPage() {
  const { sessions, getMetrics, clearAnalytics } = useAnalyticsStore()
  const [dateRange, setDateRange] = useState("7d")

  const metrics = useMemo(() => getMetrics(), [sessions])

  const formatCurrency = (amount: number) => `€${amount.toFixed(2)}`
  const formatPercentage = (value: number) => `${value.toFixed(1)}%`
  const formatTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000)
    const seconds = Math.floor((ms % 60000) / 1000)
    return `${minutes}m ${seconds}s`
  }

  const averageTimeToComplete =
    metrics.timeToComplete.length > 0
      ? metrics.timeToComplete.reduce((a, b) => a + b, 0) / metrics.timeToComplete.length
      : 0

  return (
    <div className="container mx-auto px-4 py-6 sm:py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <span className="mb-2 inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">Admin workspace</span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Checkout Analytics</h1>
          <p className="text-muted-foreground">Track conversion rates and identify abandonment patterns</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={clearAnalytics}>
            Clear Data
          </Button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sessions</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalSessions}</div>
            <p className="text-xs text-muted-foreground">Checkout attempts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPercentage(metrics.conversionRate)}</div>
            <p className="text-xs text-muted-foreground">
              {metrics.completedCheckouts} of {metrics.totalSessions} completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Order Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(metrics.averageOrderValue)}</div>
            <p className="text-xs text-muted-foreground">From completed orders</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Time to Complete</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatTime(averageTimeToComplete)}</div>
            <p className="text-xs text-muted-foreground">For successful checkouts</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="abandonment">Abandonment Analysis</TabsTrigger>
          <TabsTrigger value="sessions">Session Details</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Checkout Funnel</CardTitle>
                <CardDescription>User progression through checkout stages</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Shopping List</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div className="bg-green-600 h-2 rounded-full" style={{ width: "100%" }}></div>
                      </div>
                      <span className="text-sm font-medium">{metrics.totalSessions}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Checkout Page</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{
                            width: `${metrics.totalSessions > 0 ? ((metrics.totalSessions - (metrics.abandonmentByStage["shopping_list"] || 0)) / metrics.totalSessions) * 100 : 0}%`,
                          }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium">
                        {metrics.totalSessions - (metrics.abandonmentByStage["shopping_list"] || 0)}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Payment Page</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-orange-600 h-2 rounded-full"
                          style={{
                            width: `${metrics.totalSessions > 0 ? ((metrics.totalSessions - (metrics.abandonmentByStage["shopping_list"] || 0) - (metrics.abandonmentByStage["checkout"] || 0)) / metrics.totalSessions) * 100 : 0}%`,
                          }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium">
                        {metrics.totalSessions -
                          (metrics.abandonmentByStage["shopping_list"] || 0) -
                          (metrics.abandonmentByStage["checkout"] || 0)}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Completed</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-600 h-2 rounded-full"
                          style={{
                            width: `${metrics.totalSessions > 0 ? (metrics.completedCheckouts / metrics.totalSessions) * 100 : 0}%`,
                          }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium">{metrics.completedCheckouts}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Abandonment by Stage</CardTitle>
                <CardDescription>Where users are dropping off</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(metrics.abandonmentByStage).map(([stage, count]) => (
                    <div key={stage} className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-red-500" />
                        <span className="capitalize">{stage.replace("_", " ")}</span>
                      </div>
                      <Badge variant="destructive">{count} users</Badge>
                    </div>
                  ))}
                  {Object.keys(metrics.abandonmentByStage).length === 0 && (
                    <p className="text-muted-foreground text-center py-4">No abandonment data yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="abandonment" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Abandonment Reasons</CardTitle>
                <CardDescription>Why users are leaving the checkout process</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(metrics.popularAbandonmentReasons).map(([reason, count]) => (
                    <div key={reason} className="flex justify-between items-center">
                      <span className="capitalize">{reason.replace("_", " ")}</span>
                      <Badge variant="outline">{count} times</Badge>
                    </div>
                  ))}
                  {Object.keys(metrics.popularAbandonmentReasons).length === 0 && (
                    <p className="text-muted-foreground text-center py-4">No abandonment reasons tracked yet</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Conversion Insights</CardTitle>
                <CardDescription>Key metrics and recommendations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <TrendingUp className="h-4 w-4 text-green-600" />
                      <span className="font-medium text-green-800">Conversion Rate</span>
                    </div>
                    <p className="text-sm text-green-700">
                      {metrics.conversionRate > 70
                        ? "Excellent"
                        : metrics.conversionRate > 50
                          ? "Good"
                          : "Needs Improvement"}{" "}
                      -{formatPercentage(metrics.conversionRate)} of users complete checkout
                    </p>
                  </div>

                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Clock className="h-4 w-4 text-blue-600" />
                      <span className="font-medium text-blue-800">Average Time</span>
                    </div>
                    <p className="text-sm text-blue-700">
                      Users take {formatTime(averageTimeToComplete)} on average to complete checkout
                    </p>
                  </div>

                  <div className="p-3 bg-orange-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <DollarSign className="h-4 w-4 text-orange-600" />
                      <span className="font-medium text-orange-800">Order Value</span>
                    </div>
                    <p className="text-sm text-orange-700">
                      Average order value is {formatCurrency(metrics.averageOrderValue)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="sessions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Sessions</CardTitle>
              <CardDescription>Detailed view of checkout sessions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sessions
                  .slice(-10)
                  .reverse()
                  .map((session) => (
                    <div key={session.sessionId} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <div className="font-medium">Session {session.sessionId.slice(-8)}</div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(session.startTime).toLocaleString()}
                          </div>
                        </div>
                        <Badge variant={session.completed ? "default" : "destructive"}>
                          {session.completed ? "Completed" : "Abandoned"}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Items:</span> {session.itemCount}
                        </div>
                        <div>
                          <span className="text-muted-foreground">Value:</span> {formatCurrency(session.totalValue)}
                        </div>
                      </div>

                      <div className="mt-3">
                        <div className="text-sm font-medium mb-1">Events:</div>
                        <div className="space-y-1">
                          {session.events.map((event) => (
                            <div key={event.id} className="text-xs flex justify-between">
                              <span className="capitalize">{event.event.replace("_", " ")}</span>
                              <span className="text-muted-foreground">
                                {new Date(event.timestamp).toLocaleTimeString()}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}

                {sessions.length === 0 && (
                  <p className="text-muted-foreground text-center py-8">No sessions recorded yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
