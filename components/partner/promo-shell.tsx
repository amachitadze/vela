"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect } from "react"
import { BarChart3, BookOpen, LayoutDashboard, Megaphone } from "lucide-react"

import DemoBadge from "@/components/demo-badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { WORKSPACE_STORES } from "@/lib/promo"
import { useWorkspace } from "@/hooks/use-workspace"
import { usePromoStore } from "@/lib/promo-store"

const TABS = [
  { href: "/partner/dashboard", label: "Products", Icon: LayoutDashboard },
  { href: "/partner/promote", label: "Promote", Icon: Megaphone },
  { href: "/partner/stats", label: "Statistics", Icon: BarChart3 },
  { href: "/partner/store-page", label: "Store page", Icon: BookOpen },
]

/** Shared header for the partner growth pages: title, store being viewed (demo) and section tabs. */
export default function PromoShell({
  title,
  subtitle,
  demo = true,
  children,
}: {
  title: string
  subtitle: string
  /** Show the “Demo data” badge (off for pages that work with real data) */
  demo?: boolean
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const { store, locked, isSuper, setStore } = useWorkspace()
  const load = usePromoStore((s) => s.load)
  const authed = usePromoStore((s) => s.authed)
  useEffect(() => {
    void load()
  }, [load])

  return (
    <div className="container mx-auto px-4 py-6 sm:py-8">
      <header className="mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-green-950 via-green-900 to-green-700 p-5 text-white sm:p-7">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">Partner workspace</span>
          {demo && <DemoBadge />}
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">{title}</h1>
            <p className="mt-1 max-w-2xl text-sm text-green-100/90 sm:text-base">{subtitle}</p>
          </div>
          {locked ? (
            <div className="rounded-2xl bg-white/15 px-4 py-2 text-sm">
              <span className="block text-xs text-green-100/90">Your store</span>
              <span className="text-lg font-bold">{store}</span>
            </div>
          ) : (
          <div className="w-full sm:w-56">
            <label htmlFor="workspace-store" className="mb-1 block text-xs font-medium text-green-100/90">
              {isSuper ? "Store" : "Viewing store (demo)"}
            </label>
            <Select value={store} onValueChange={setStore}>
              <SelectTrigger id="workspace-store" className="bg-white text-foreground">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {WORKSPACE_STORES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          )}
        </div>
      </header>

      <nav aria-label="Partner sections" className="mb-6 grid grid-cols-2 gap-2 sm:flex">
        {TABS.map(({ href, label, Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full px-2 py-2 text-sm sm:gap-2 sm:px-4 font-semibold transition-colors ${
                active ? "bg-green-600 text-white shadow-soft" : "bg-white text-foreground ring-1 ring-border hover:bg-green-50"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </Link>
          )
        })}
      </nav>

      {authed === false && (
        <p role="status" className="mb-6 rounded-2xl bg-yellow-50 p-4 text-sm text-yellow-900 ring-1 ring-yellow-200">
          You are browsing without a store account, so nothing here is saved. Sign in with a store account (for example the
          Mercadona demo account) to launch campaigns and offers and see live numbers.
        </p>
      )}

      {children}
    </div>
  )
}
