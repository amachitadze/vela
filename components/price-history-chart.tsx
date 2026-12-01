"use client"

import { useEffect, useState } from "react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

// Mock data for price history
const generateMockPriceHistory = (productId: string) => {
  const stores = ["Mercadona", "Lidl", "Carrefour", "Dia"]
  const today = new Date()
  const data = []

  for (let i = 30; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)

    const entry: any = {
      date: date.toISOString().split("T")[0],
    }

    stores.forEach((store) => {
      // Generate a base price between 5 and 15
      const basePrice = 5 + Math.random() * 10
      // Add some variation over time
      const variation = Math.sin(i / 5)
      // Apply the variation to create a realistic price trend
      entry[store] = +(basePrice + variation).toFixed(2)
    })

    data.push(entry)
  }

  return data
}

export default function PriceHistoryChart({ productId }: { productId: string }) {
  const [data, setData] = useState<any[]>([])

  useEffect(() => {
    // In a real app, we would fetch this data from an API
    const priceHistory = generateMockPriceHistory(productId)
    setData(priceHistory)
  }, [productId])

  if (data.length === 0) {
    return <div>Loading price history...</div>
  }

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{
            top: 5,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12 }}
            tickFormatter={(value) => {
              const date = new Date(value)
              return `${date.getDate()}/${date.getMonth() + 1}`
            }}
          />
          <YAxis tick={{ fontSize: 12 }} tickFormatter={(value) => `€${value}`} />
          <Tooltip
            formatter={(value) => [`€${value}`, ""]}
            labelFormatter={(label) => {
              const date = new Date(String(label))
              return date.toLocaleDateString("es-ES")
            }}
          />
          <Legend />
          <Line type="monotone" dataKey="Mercadona" stroke="#34A853" activeDot={{ r: 8 }} />
          <Line type="monotone" dataKey="Lidl" stroke="#4285F4" />
          <Line type="monotone" dataKey="Carrefour" stroke="#EA4335" />
          <Line type="monotone" dataKey="Dia" stroke="#FBBC05" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
