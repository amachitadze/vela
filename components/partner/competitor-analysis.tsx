"use client"

import { useState } from "react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  type TooltipContentProps,
} from "recharts"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface CompetitorAnalysisProps {
  height?: number
}

// Mock data
const competitorData = [
  { name: "Your Store", better: 0, same: 0, worse: 0 },
  { name: "Mercadona", better: 12, same: 8, worse: 18 },
  { name: "Carrefour", better: 15, same: 10, worse: 15 },
  { name: "Lidl", better: 20, same: 12, worse: 10 },
  { name: "Dia", better: 8, same: 6, worse: 22 },
  { name: "Aldi", better: 16, same: 9, worse: 14 },
]

const categoryData = {
  all: competitorData,
  fruits: [
    { name: "Your Store", better: 0, same: 0, worse: 0 },
    { name: "Mercadona", better: 3, same: 2, worse: 5 },
    { name: "Carrefour", better: 4, same: 3, worse: 3 },
    { name: "Lidl", better: 6, same: 2, worse: 2 },
    { name: "Dia", better: 2, same: 1, worse: 7 },
    { name: "Aldi", better: 5, same: 2, worse: 3 },
  ],
  dairy: [
    { name: "Your Store", better: 0, same: 0, worse: 0 },
    { name: "Mercadona", better: 2, same: 3, worse: 4 },
    { name: "Carrefour", better: 3, same: 2, worse: 4 },
    { name: "Lidl", better: 5, same: 3, worse: 1 },
    { name: "Dia", better: 1, same: 2, worse: 6 },
    { name: "Aldi", better: 4, same: 2, worse: 3 },
  ],
  meat: [
    { name: "Your Store", better: 0, same: 0, worse: 0 },
    { name: "Mercadona", better: 4, same: 1, worse: 3 },
    { name: "Carrefour", better: 3, same: 2, worse: 3 },
    { name: "Lidl", better: 2, same: 3, worse: 3 },
    { name: "Dia", better: 2, same: 1, worse: 5 },
    { name: "Aldi", better: 3, same: 2, worse: 3 },
  ],
  bakery: [
    { name: "Your Store", better: 0, same: 0, worse: 0 },
    { name: "Mercadona", better: 1, same: 1, worse: 3 },
    { name: "Carrefour", better: 2, same: 1, worse: 2 },
    { name: "Lidl", better: 3, same: 2, worse: 0 },
    { name: "Dia", better: 1, same: 1, worse: 3 },
    { name: "Aldi", better: 2, same: 1, worse: 2 },
  ],
  oils: [
    { name: "Your Store", better: 0, same: 0, worse: 0 },
    { name: "Mercadona", better: 2, same: 1, worse: 3 },
    { name: "Carrefour", better: 3, same: 2, worse: 3 },
    { name: "Lidl", better: 4, same: 2, worse: 4 },
    { name: "Dia", better: 2, same: 1, worse: 1 },
    { name: "Aldi", better: 2, same: 2, worse: 3 },
  ],
}

export function PartnerCompetitorAnalysis({ height = 350 }: CompetitorAnalysisProps) {
  const [category, setCategory] = useState<string>("all")

  const data = categoryData[category as keyof typeof categoryData] || competitorData

  const CustomTooltip = ({ active, payload, label }: Partial<TooltipContentProps<number, string>>) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border rounded-md shadow-md p-3">
          <p className="font-medium mb-2">{label}</p>
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <div className="h-3 w-3 rounded-full" style={{ backgroundColor: entry.color }} />
              <span>
                {entry.name}: {entry.value}
              </span>
            </div>
          ))}
        </div>
      )
    }

    return null
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="fruits">Fruits & Vegetables</SelectItem>
            <SelectItem value="dairy">Dairy & Eggs</SelectItem>
            <SelectItem value="meat">Meat & Seafood</SelectItem>
            <SelectItem value="bakery">Bakery</SelectItem>
            <SelectItem value="oils">Oils & Vinegars</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" />
          <YAxis dataKey="name" type="category" width={100} />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Bar dataKey="better" name="Better Price" fill="#10b981" stackId="stack" />
          <Bar dataKey="same" name="Same Price" fill="#6b7280" stackId="stack" />
          <Bar dataKey="worse" name="Worse Price" fill="#ef4444" stackId="stack" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
