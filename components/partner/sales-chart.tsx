"use client"

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  type TooltipContentProps,
} from "recharts"

interface SalesChartProps {
  height?: number
}

export function PartnerSalesChart({ height = 350 }: SalesChartProps) {
  // Mock data for the chart
  const data = [
    { date: "May 1", views: 420, additions: 120 },
    { date: "May 2", views: 380, additions: 105 },
    { date: "May 3", views: 450, additions: 132 },
    { date: "May 4", views: 520, additions: 168 },
    { date: "May 5", views: 490, additions: 145 },
    { date: "May 6", views: 510, additions: 160 },
    { date: "May 7", views: 580, additions: 190 },
    { date: "May 8", views: 620, additions: 210 },
    { date: "May 9", views: 590, additions: 195 },
    { date: "May 10", views: 640, additions: 220 },
    { date: "May 11", views: 680, additions: 235 },
    { date: "May 12", views: 660, additions: 225 },
    { date: "May 13", views: 700, additions: 245 },
    { date: "May 14", views: 750, additions: 260 },
  ]

  const CustomTooltip = ({ active, payload, label }: Partial<TooltipContentProps<number, string>>) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border rounded-xl shadow-md p-3">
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
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        <Line type="monotone" dataKey="views" stroke="#3b82f6" strokeWidth={2} activeDot={{ r: 8 }} />
        <Line type="monotone" dataKey="additions" stroke="#10b981" strokeWidth={2} />
      </LineChart>
    </ResponsiveContainer>
  )
}
