"use client"

import { useState } from "react"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, type TooltipContentProps } from "recharts"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface CustomerInsightsProps {
  height?: number
}

// Mock data
const ageData = [
  { name: "18-24", value: 15 },
  { name: "25-34", value: 32 },
  { name: "35-44", value: 28 },
  { name: "45-54", value: 18 },
  { name: "55+", value: 7 },
]

const frequencyData = [
  { name: "Daily", value: 5 },
  { name: "Weekly", value: 45 },
  { name: "Bi-weekly", value: 30 },
  { name: "Monthly", value: 15 },
  { name: "Rarely", value: 5 },
]

const deviceData = [
  { name: "Mobile", value: 65 },
  { name: "Desktop", value: 25 },
  { name: "Tablet", value: 10 },
]

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"]

export function PartnerCustomerInsights({ height = 350 }: CustomerInsightsProps) {
  const [activeTab, setActiveTab] = useState("age")

  const getActiveData = () => {
    switch (activeTab) {
      case "age":
        return ageData
      case "frequency":
        return frequencyData
      case "device":
        return deviceData
      default:
        return ageData
    }
  }

  const CustomTooltip = ({ active, payload }: Partial<TooltipContentProps<number, string>>) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border rounded-md shadow-md p-3">
          <p className="font-medium">{payload[0].name}</p>
          <p className="text-lg">{payload[0].value}%</p>
        </div>
      )
    }

    return null
  }

  return (
    <div>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="age">Age Groups</TabsTrigger>
          <TabsTrigger value="frequency">Shopping Frequency</TabsTrigger>
          <TabsTrigger value="device">Device Usage</TabsTrigger>
        </TabsList>
      </Tabs>

      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={getActiveData()}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
            label={({ name, percent }) => `${name}: ${((percent ?? 0) * 100).toFixed(0)}%`}
          >
            {getActiveData().map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
