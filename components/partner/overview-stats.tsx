"use client"

import { ArrowUpRight, ArrowDownRight, HelpCircle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface OverviewStatsProps {
  isLoading: boolean
  dateRange: { from: Date; to: Date }
}

export function PartnerOverviewStats({ isLoading, dateRange }: OverviewStatsProps) {
  // Mock data
  const stats = [
    {
      title: "Total Views",
      value: 12458,
      change: 12.5,
      tooltip: "Total number of times your products were viewed",
    },
    {
      title: "Price Comparisons",
      value: 8932,
      change: 8.2,
      tooltip: "Number of times your products were compared with competitors",
    },
    {
      title: "List Additions",
      value: 3241,
      change: -2.4,
      tooltip: "Number of times your products were added to shopping lists",
    },
    {
      title: "Conversion Rate",
      value: 26.02,
      change: 4.1,
      isPercentage: true,
      tooltip: "Percentage of views that resulted in list additions",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {isLoading
        ? Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-5 w-32 mb-1" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-20 mb-1" />
                <Skeleton className="h-4 w-24" />
              </CardContent>
            </Card>
          ))
        : stats.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center">
                  {stat.title}
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="h-3.5 w-3.5 ml-1 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{stat.tooltip}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stat.isPercentage ? `${stat.value.toFixed(2)}%` : stat.value.toLocaleString()}
                </div>
                <div className={`flex items-center text-xs ${stat.change >= 0 ? "text-green-600" : "text-red-600"}`}>
                  {stat.change >= 0 ? (
                    <ArrowUpRight className="mr-1 h-3 w-3" />
                  ) : (
                    <ArrowDownRight className="mr-1 h-3 w-3" />
                  )}
                  {Math.abs(stat.change)}% from previous period
                </div>
              </CardContent>
            </Card>
          ))}
    </div>
  )
}
