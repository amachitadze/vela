"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import type { ComponentType, ReactNode } from "react"
import {
  BarChart,
  BookOpen,
  ChevronDown,
  CreditCard as CardIcon,
  FileText,
  Heart,
  HelpCircle,
  LayoutDashboard,
  List,
  LogOut,
  Megaphone,
  TrendingUp,
  PenTool,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  Utensils,
  X,
} from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useAuthStore } from "@/lib/auth-store"
import { useAppStore } from "@/lib/store"

const initials = (name?: string, email?: string) => {
  const src = (name || email || "U").trim()
  const parts = src.split(/\s+/).filter(Boolean)
  return ((parts[0]?.[0] ?? "U") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase()
}

function MenuLink({
  href,
  icon: Icon,
  label,
  count,
  tone = "green",
}: {
  href: string
  icon: ComponentType<{ className?: string }>
  label: string
  count?: number
  tone?: "green" | "amber" | "blue" | "violet"
}) {
  const tones = {
    green: "bg-green-50 text-green-700",
    amber: "bg-amber-50 text-amber-700",
    blue: "bg-blue-50 text-blue-700",
    violet: "bg-violet-50 text-violet-700",
  }
  return (
    <DropdownMenuItem asChild className="cursor-pointer gap-3 rounded-lg px-2 py-2">
      <Link href={href}>
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tones[tone]}`}>
          <Icon className="h-4 w-4" />
        </span>
        <span className="flex-1 text-sm">{label}</span>
        {count ? (
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">{count}</span>
        ) : null}
      </Link>
    </DropdownMenuItem>
  )
}

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <DropdownMenuGroup>
    <DropdownMenuLabel className="px-2 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
      {title}
    </DropdownMenuLabel>
    {children}
  </DropdownMenuGroup>
)

type NavItem = {
  href: string
  icon: ComponentType<{ className?: string }>
  label: string
  tone?: "green" | "amber" | "blue" | "violet"
  count?: number
}

/** Full-screen account menu for phones: slides up over the whole screen and closes itself on navigation. */
function MobileUserMenu({
  name,
  email,
  badge,
  showUpgrade,
  canManage,
  listItems,
  savedCount,
  favoritesCount,
  onLogout,
}: {
  name?: string
  email?: string
  badge: string
  showUpgrade: boolean
  canManage: boolean
  listItems: number
  savedCount: number
  favoritesCount: number
  onLogout: () => void
}) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  useEffect(() => setOpen(false), [pathname])
  const close = () => setOpen(false)

  const tones = {
    green: "bg-green-50 text-green-700",
    amber: "bg-amber-50 text-amber-700",
    blue: "bg-blue-50 text-blue-700",
    violet: "bg-violet-50 text-violet-700",
  }

  const groups: { title: string; items: NavItem[] }[] = [
    {
      title: "Shopping",
      items: [
        { href: "/create-list", icon: List, label: "Create a List" },
        { href: "/saved-lists", icon: FileText, label: "My Lists", count: savedCount },
        { href: "/favorites", icon: Heart, label: "Favorites", tone: "amber", count: favoritesCount },
        { href: "/loyalty-cards", icon: CardIcon, label: "Loyalty Cards", tone: "blue" },
        { href: "/orders", icon: ShoppingBag, label: "My Orders", tone: "blue" },
      ],
    },
    {
      title: "Savings & recipes",
      items: [
        { href: "/statistics", icon: BarChart, label: "My Savings" },
        { href: "/saved-recipes", icon: BookOpen, label: "Saved Recipes", tone: "amber" },
        { href: "/profile/contributions", icon: PenTool, label: "My Contributions", tone: "violet" },
      ],
    },
    ...(canManage
      ? [
          {
            title: "Content management",
            items: [
              { href: "/blog/new", icon: Utensils, label: "Add New Recipe", tone: "violet" as const },
            ],
          },
        ]
      : []),
  ]

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          className="flex h-10 items-center rounded-full pl-1 pr-1 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
          aria-label="User menu"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-600 text-xs font-semibold text-white ring-2 ring-green-100">
            {initials(name, email)}
          </span>
        </button>
      </SheetTrigger>

      <SheetContent
        side="bottom"
        className="flex h-[100dvh] flex-col gap-0 border-t-0 bg-background p-0 [&>button]:hidden"
      >
        <SheetTitle className="sr-only">Account menu</SheetTitle>
        <SheetDescription className="sr-only">Your account, lists, orders and settings</SheetDescription>

        {/* Header: profile + close */}
        <div className="flex items-center gap-3 border-b bg-gradient-to-br from-green-900 to-green-700 px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] text-white">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15 text-base font-semibold ring-1 ring-white/25">
            {initials(name, email)}
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate font-semibold leading-tight">{name || "My Account"}</div>
            <div className="truncate text-xs text-green-100">{email}</div>
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-xs font-medium">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {badge}
            </span>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close menu"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4">
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              { href: "/list", label: "In list", value: listItems },
              { href: "/saved-lists", label: "Lists", value: savedCount },
              { href: "/favorites", label: "Favorites", value: favoritesCount },
            ].map((s) => (
              <Link
                key={s.href}
                href={s.href}
                onClick={close}
                className="flex flex-col items-center gap-0.5 rounded-2xl bg-green-50 py-3 ring-1 ring-green-100 active:bg-green-100"
              >
                <span className="text-xl font-semibold tabular-nums">{s.value}</span>
                <span className="text-xs text-muted-foreground">{s.label}</span>
              </Link>
            ))}
          </div>

          {showUpgrade && (
            <Link
              href="/pricing"
              onClick={close}
              className="mt-3 flex items-center justify-between rounded-2xl bg-yellow-100 px-4 py-3 text-sm font-semibold text-green-900"
            >
              <span>Upgrade your plan</span>
              <span aria-hidden="true">→</span>
            </Link>
          )}

          {groups.map((g) => (
            <section key={g.title} className="mt-5" aria-label={g.title}>
              <h3 className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                {g.title}
              </h3>
              <ul className="overflow-hidden rounded-2xl border bg-white">
                {g.items.map((it) => (
                  <li key={it.href} className="border-b last:border-b-0">
                    <Link
                      href={it.href}
                      onClick={close}
                      className={`flex min-h-[52px] items-center gap-3 px-3 py-2 transition-colors active:bg-muted ${
                        pathname === it.href ? "bg-green-50" : ""
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tones[it.tone ?? "green"]}`}
                      >
                        <it.icon className="h-5 w-5" />
                      </span>
                      <span className="flex-1 text-[15px] font-medium">{it.label}</span>
                      {it.count ? (
                        <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
                          {it.count}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <div className="mt-5 grid grid-cols-2 gap-2">
            <Link
              href="/settings"
              onClick={close}
              className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border bg-white text-[15px] font-medium active:bg-muted"
            >
              <Settings className="h-5 w-5 text-muted-foreground" />
              Settings
            </Link>
            <Link
              href="/contact"
              onClick={close}
              className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border bg-white text-[15px] font-medium active:bg-muted"
            >
              <HelpCircle className="h-5 w-5 text-muted-foreground" />
              Help
            </Link>
          </div>

          <button
            type="button"
            onClick={() => {
              close()
              onLogout()
            }}
            className="mt-3 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 text-[15px] font-semibold text-red-600 active:bg-red-100"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
/** Account menu: profile card with plan and live counts, grouped links, sign out. Phones get a full-screen sheet, larger screens a dropdown. */
export default function UserMenu() {
  const { user, logout } = useAuthStore()
  const { shoppingList, savedLists, favorites } = useAppStore()
  if (!user) return null

  const isSuper = user.serverRole === "super_admin" || user.role === "admin"
  const isPartner = user.serverRole === "partner"
  const canManage = user.email?.toLowerCase() === "partner@veli.ge" || user.role === "partner" || user.role === "admin"
  const plan = user.plan ?? "free"
  const badge = isSuper
    ? "Super Admin"
    : isPartner
      ? `Partner${user.storeId ? " · " + user.storeId : ""}`
      : canManage
        ? "Partner account"
        : `${plan[0].toUpperCase()}${plan.slice(1)} plan`
  const listItems = shoppingList.reduce((n, i) => n + i.quantity, 0)

  return (
    <>
    <MobileUserMenu
      name={user.name}
      email={user.email}
      badge={badge}
      showUpgrade={!isSuper && !isPartner && !canManage && plan === "free"}
      canManage={canManage}
      listItems={listItems}
      savedCount={savedLists.length}
      favoritesCount={favorites.length}
      onLogout={logout}
    />
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="group hidden h-10 md:flex items-center gap-1 rounded-full pl-1 pr-2 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-muted"
          aria-label="User menu"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-600 text-xs font-semibold text-white ring-2 ring-green-100">
            {initials(user.name, user.email)}
          </span>
          <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        collisionPadding={8}
        className="w-[min(320px,calc(100vw-16px))] max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto overscroll-contain rounded-2xl p-2 shadow-card-hover"
      >
        {/* Profile card */}
        <div className="rounded-xl bg-gradient-to-br from-green-50 to-white p-3 ring-1 ring-green-100">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-600 text-sm font-semibold text-white">
              {initials(user.name, user.email)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold leading-tight">{user.name || "My Account"}</div>
              <div className="truncate text-xs text-muted-foreground">{user.email}</div>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-xs font-medium text-green-700 ring-1 ring-green-200">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {badge}
            </span>
            {!isSuper && !isPartner && !canManage && plan === "free" && (
              <Link href="/pricing" className="text-xs font-medium text-green-700 hover:underline">
                Upgrade
              </Link>
            )}
          </div>
          {/* Live counts from the account */}
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            {[
              { href: "/list", label: "In list", value: listItems, icon: ShoppingCart },
              { href: "/saved-lists", label: "Lists", value: savedLists.length, icon: FileText },
              { href: "/favorites", label: "Favorites", value: favorites.length, icon: Heart },
            ].map((s) => (
              <DropdownMenuItem key={s.href} asChild className="cursor-pointer justify-center rounded-lg bg-white p-2 ring-1 ring-border/60">
                <Link href={s.href} className="flex flex-col items-center gap-0.5">
                  <span className="text-base font-semibold tabular-nums">{s.value}</span>
                  <span className="text-[11px] text-muted-foreground">{s.label}</span>
                </Link>
              </DropdownMenuItem>
            ))}
          </div>
        </div>

        <Section title="Shopping">
          <MenuLink href="/create-list" icon={List} label="Create a List" />
          <MenuLink href="/saved-lists" icon={FileText} label="My Lists" count={savedLists.length} />
          <MenuLink href="/favorites" icon={Heart} label="Favorites" count={favorites.length} tone="amber" />
          <MenuLink href="/loyalty-cards" icon={CardIcon} label="Loyalty Cards" tone="blue" />
          <MenuLink href="/orders" icon={ShoppingBag} label="My Orders" tone="blue" />
        </Section>

        <Section title="Savings & recipes">
          <MenuLink href="/statistics" icon={BarChart} label="My Savings" />
          <MenuLink href="/saved-recipes" icon={BookOpen} label="Saved Recipes" tone="amber" />
          <MenuLink href="/profile/contributions" icon={PenTool} label="My Contributions" tone="violet" />
        </Section>

        {canManage && (
          <Section title="Content management">
            <MenuLink href="/blog/new" icon={Utensils} label="Add New Recipe" tone="violet" />
            {isSuper ? (
              <MenuLink href="/admin" icon={LayoutDashboard} label="Admin console" tone="violet" />
            ) : isPartner ? (
              <>
                <MenuLink href="/partner/dashboard" icon={Store} label="My store prices" tone="violet" />
                <MenuLink href="/partner/promote" icon={Megaphone} label="Promote" tone="violet" />
                <MenuLink href="/partner/stats" icon={TrendingUp} label="Statistics" tone="violet" />
              </>
            ) : (
              <>
                <MenuLink href="/admin/marketplace" icon={Store} label="Manage Marketplace" tone="violet" />
                <MenuLink href="/partner/promote" icon={Megaphone} label="Promote & Statistics" tone="violet" />
              </>
            )}
          </Section>
        )}

        <DropdownMenuSeparator className="my-2" />
        <div className="grid grid-cols-2 gap-1">
          <DropdownMenuItem asChild className="cursor-pointer gap-2 rounded-lg px-2 py-2">
            <Link href="/settings">
              <Settings className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Settings</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="cursor-pointer gap-2 rounded-lg px-2 py-2">
            <Link href="/contact">
              <HelpCircle className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Help</span>
            </Link>
          </DropdownMenuItem>
        </div>
        <DropdownMenuItem
          onClick={logout}
          className="mt-1 cursor-pointer gap-2 rounded-lg px-2 py-2 text-red-600 focus:bg-red-50 focus:text-red-700"
        >
          <LogOut className="h-4 w-4" />
          <span className="text-sm font-medium">Logout</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    </>
  )
}
