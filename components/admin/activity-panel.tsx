"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"

interface ActivityRow {
  id: number
  user_email: string | null
  action: string
  entity: string | null
  entity_id: string | null
  product_name: string | null
  details: any
  created_at: string
}

interface AdminUserRow {
  id: string
  email: string
  name: string
  role: string
  store_name: string | null
  last_login_at: string | null
}

const fmtTime = (s: string | null) =>
  s ? new Date(s).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "never"

const money = (v: unknown) => (v === null || v === undefined ? "—" : `€${Number(v).toFixed(2)}`)

function describe(a: ActivityRow) {
  switch (a.action) {
    case "auth.login":
      return "Signed in"
    case "product.create":
      return `Added product “${a.details?.name ?? a.product_name ?? ""}”`
    case "price.update": {
      const before = a.details?.before?.price
      const after = a.details?.after?.price
      return `${a.product_name ?? "Product"} at ${a.details?.store ?? "?"}: ${money(before)} → ${money(after)}${
        a.details?.after?.in_stock === false ? " (out of stock)" : ""
      }`
    }
    default:
      return a.action
  }
}

/** Super admin: everything that happened in the admin area, and who can sign in. */
export default function ActivityPanel() {
  const [data, setData] = useState<{ activity: ActivityRow[]; users: AdminUserRow[] } | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetch("/api/admin/activity", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setError(true))
  }, [])

  if (error) return <p className="py-8 text-center text-muted-foreground">Only the super admin can see activity.</p>
  if (!data) return <Skeleton className="h-64 w-full rounded-xl" />

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Activity</CardTitle>
          <CardDescription>Every sign-in, product and price change, newest first.</CardDescription>
        </CardHeader>
        <CardContent>
          {data.activity.length === 0 ? (
            <p className="text-muted-foreground">No activity yet.</p>
          ) : (
            <ol className="divide-y">
              {data.activity.map((a) => (
                <li key={a.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-sm">{describe(a)}</div>
                    <div className="text-xs text-muted-foreground">{a.user_email ?? "system"}</div>
                  </div>
                  <time className="shrink-0 text-xs text-muted-foreground" dateTime={a.created_at}>
                    {fmtTime(a.created_at)}
                  </time>
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Admin accounts</CardTitle>
          <CardDescription>Server-verified accounts that can change data.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.users.map((u) => (
            <div key={u.id} className="rounded-lg border p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">{u.name}</span>
                <Badge variant={u.role === "super_admin" ? "default" : "outline"}>
                  {u.role === "super_admin" ? "Super admin" : u.store_name ?? "Partner"}
                </Badge>
              </div>
              <div className="text-xs text-muted-foreground">{u.email}</div>
              <div className="text-xs text-muted-foreground">Last sign-in: {fmtTime(u.last_login_at)}</div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
