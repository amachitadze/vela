"use client"

import { useEffect, useMemo, useState } from "react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

interface PricePoint {
  store: string
  price: number | null
  inStock: boolean
  at: string
}

const COLORS = ["#147d3c", "#0050aa", "#e2001a", "#d97706", "#7c3aed", "#0891b2"]
const day = (iso: string) => iso.slice(0, 10)
const fmtDay = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" })

/**
 * Real price history: every price a store has entered for this product, by day.
 * No invented data — until a store has changed its price, we list current prices instead.
 */
export default function PriceHistoryChart({ productId }: { productId: string }) {
  const [points, setPoints] = useState<PricePoint[] | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch(`/api/price-history?productId=${encodeURIComponent(productId)}`)
      .then((r) => (r.ok ? r.json() : { points: [] }))
      .then((d) => !cancelled && setPoints(d.points ?? []))
      .catch(() => !cancelled && setPoints([]))
    return () => {
      cancelled = true
    }
  }, [productId])

  const { stores, rows, latest, hasTrend } = useMemo(() => {
    const pts = (points ?? []).filter((p) => p.price !== null)
    const stores = [...new Set(pts.map((p) => p.store))].sort()
    const days = [...new Set(pts.map((p) => day(p.at)))].sort()
    // Last price of each store per day, carried forward between changes
    const last: Record<string, number | undefined> = {}
    const rows = days.map((d) => {
      for (const p of pts.filter((x) => day(x.at) === d)) last[p.store] = p.price as number
      return { date: d, ...Object.fromEntries(stores.map((s) => [s, last[s]])) }
    })
    const latest = stores.map((s) => {
      const mine = pts.filter((p) => p.store === s)
      return mine[mine.length - 1]
    })
    const hasTrend = days.length >= 2
    return { stores, rows, latest, hasTrend }
  }, [points])

  if (points === null) return <div className="h-40 animate-pulse rounded-lg bg-muted" aria-busy="true" />

  if (stores.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No prices recorded yet. The history starts as soon as stores add prices for this product.
      </p>
    )
  }

  return (
    <div className="space-y-4">
      {hasTrend ? (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rows} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} tickFormatter={fmtDay} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `€${v}`} domain={["auto", "auto"]} />
              <Tooltip
                formatter={(value) => [`€${Number(value).toFixed(2)}`, ""]}
                labelFormatter={(label) => fmtDay(String(label))}
              />
              <Legend />
              {stores.map((s, i) => (
                <Line key={s} type="stepAfter" dataKey={s} stroke={COLORS[i % COLORS.length]} connectNulls dot />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Price history builds up as stores update their prices. Current recorded prices:
        </p>
      )}
      <ul className="grid gap-2 sm:grid-cols-2">
        {latest.map((p) => (
          <li key={p.store} className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
            <span className="font-medium">{p.store}</span>
            <span className="tabular-nums">
              €{(p.price as number).toFixed(2)}{" "}
              <span className="text-xs text-muted-foreground">· {fmtDay(p.at)}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
