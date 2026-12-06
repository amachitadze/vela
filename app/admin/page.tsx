"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { BarChart3, DollarSign, History, ShieldAlert, Tags } from "lucide-react"

import ProtectedRoute from "@/components/protected-route"
import DemoBadge from "@/components/demo-badge"
import SiteOverview from "@/components/admin/site-overview"
import RevenuePanel from "@/components/admin/revenue-panel"
import ActivityPanel from "@/components/admin/activity-panel"
import PriceManager, { AdminSignInNotice, useAdminUser } from "@/components/admin/price-manager"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/lib/auth-store"

const TABS = [
  { id: "overview", label: "Overview", Icon: BarChart3 },
  { id: "revenue", label: "Stores & revenue", Icon: DollarSign },
  { id: "prices", label: "Prices", Icon: Tags },
  { id: "activity", label: "Activity", Icon: History },
] as const

type TabId = (typeof TABS)[number]["id"]

/** Super admin console: the whole site in one place. Store accounts get their own workspace instead. */
export default function AdminConsolePage() {
  const user = useAuthStore((s) => s.user)
  const isSuper = user?.role === "admin" || user?.serverRole === "super_admin"
  const adminUser = useAdminUser()
  const [tab, setTab] = useState<TabId>("overview")

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab")
    if (TABS.some((x) => x.id === t)) setTab(t as TabId)
  }, [])

  const open = (id: string) => {
    setTab(id as TabId)
    window.history.replaceState(null, "", `/admin?tab=${id}`)
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <header className="mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-green-950 via-green-900 to-green-700 p-5 text-white sm:p-7">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">Super admin</span>
            <DemoBadge label="Traffic and revenue are demo" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">Vela console</h1>
          <p className="mt-1 max-w-2xl text-sm text-green-100/90 sm:text-base">
            The whole site: who is on Vela, who bought what, and every store’s prices. Store accounts manage only their own store.
          </p>
        </header>

        {!isSuper ? (
          <div className="rounded-3xl border bg-white p-8 text-center">
            <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-yellow-600" aria-hidden="true" />
            <h2 className="mb-1 text-xl font-bold">Super admin only</h2>
            <p className="mb-4 text-muted-foreground">This console shows the whole site. Store accounts have their own workspace.</p>
            <Button asChild>
              <Link href="/partner/dashboard">Open my store workspace</Link>
            </Button>
          </div>
        ) : (
          <>
            <div role="tablist" aria-label="Console sections" className="mb-6 flex flex-wrap gap-2">
              {TABS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => open(id)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    tab === id ? "bg-green-600 text-white shadow-soft" : "bg-white ring-1 ring-border hover:bg-green-50"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>

            {tab === "overview" && <SiteOverview onOpen={open} />}
            {tab === "revenue" && <RevenuePanel />}
            {tab === "prices" &&
              (adminUser === undefined ? null : adminUser ? <PriceManager user={adminUser} /> : <AdminSignInNotice />)}
            {tab === "activity" && <ActivityPanel />}
          </>
        )}
      </div>
    </ProtectedRoute>
  )
}
