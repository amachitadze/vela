import type { Metadata } from "next"
import Link from "next/link"
import type { ReactNode } from "react"
import { ArrowLeft, Check, Heart, Search, ShoppingCart, Tag, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { SectionHeader } from "@/components/home-hero"

export const metadata: Metadata = {
  title: "Design System - Vela",
  description: "Colors, typography, spacing, components and rules that every Vela page is built from.",
  robots: { index: false },
}

// ---------- tokens (mirror tailwind.config.ts / app/globals.css; change them there) ----------
const GREEN = [
  ["50", "#effaf3", "Tints, hover backgrounds"],
  ["100", "#dbf3e3", "Icon tiles, soft borders"],
  ["200", "#b7e6c8", "Borders on green surfaces"],
  ["300", "#84d3a3", "Decorative"],
  ["400", "#4cb87a", "Decorative"],
  ["500", "#1c9f4d", "Brand green (large accents, icons)"],
  ["600", "#147d3c", "PRIMARY — buttons, links (AA on white 5.2:1)"],
  ["700", "#11672f", "Hover / pressed, text on tints"],
  ["800", "#0f5227", "Dark surfaces"],
  ["900", "#0c4221", "Hero gradient"],
  ["950", "#052512", "Hero gradient start"],
] as const

const SEMANTIC = [
  ["background", "bg-background", "#f6f8f6", "Page background (soft off-white)"],
  ["card", "bg-card border", "#ffffff", "Cards, inputs, popovers"],
  ["muted", "bg-muted", "#f1f4f1", "Quiet fills, skeletons"],
  ["border", "bg-border", "#e2e7e3", "Dividers, card outlines"],
  ["foreground", "bg-foreground", "#1a1a1a", "Body text"],
  ["muted-foreground", "bg-muted-foreground", "#5c615e", "Secondary text (AA on white)"],
  ["accent", "bg-accent", "#ffd447", "Highlights: discount badges, hero emphasis — never for text on white"],
  ["destructive", "bg-destructive", "#ef4444", "Errors, delete, logout"],
] as const

const RADIUS = [
  ["rounded-full", "Buttons, badges, chips, avatars"],
  ["rounded-3xl", "Hero, big section containers (2rem on home)"],
  ["rounded-2xl", "Cards, menus, tiles"],
  ["rounded-xl", "Inputs, images inside cards"],
  ["rounded-lg", "Menu rows, small controls"],
] as const

const SHADOWS = [
  ["shadow-card", "Resting cards"],
  ["shadow-card-hover", "Hovered / raised cards, menus, dropdowns"],
  ["shadow-soft", "Large floating surfaces"],
  ["shadow-primary-glow", "Primary button hover"],
] as const

const TYPE = [
  ["Display", "text-4xl sm:text-5xl md:text-6xl font-bold", "Hero headline only", "Find the best prices."],
  ["H1", "text-3xl sm:text-4xl font-bold", "Page title (one per page)", "Weekly basics"],
  ["H2", "text-2xl sm:text-3xl font-bold", "Section title (SectionHeader)", "Today's Best Deals"],
  ["H3", "text-base sm:text-lg font-semibold", "Card title", "Leche Semidesnatada"],
  ["Body", "text-base", "Default reading text", "Compare prices across supermarkets."],
  ["Small", "text-sm text-muted-foreground", "Hints, descriptions", "Updated 3 Dec"],
  ["Caption", "text-xs font-medium", "Chips, meta, badges", "Expires in 2 days"],
  ["Price", "text-lg sm:text-xl font-bold tracking-tight text-green-700", "Prices always green-700, tabular", "€1.15"],
] as const

function Section({ id, title, children, note }: { id: string; title: string; children: ReactNode; note?: string }) {
  return (
    <section id={id} className="scroll-mt-24">
      <div className="mb-5">
        <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
        {note && <p className="mt-1 text-sm text-muted-foreground sm:text-base">{note}</p>}
      </div>
      {children}
    </section>
  )
}

function Spec({ children }: { children: ReactNode }) {
  return <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground/80">{children}</code>
}

const NAV = [
  ["principles", "Principles"],
  ["color", "Color"],
  ["type", "Typography"],
  ["shape", "Radius & shadow"],
  ["spacing", "Layout"],
  ["buttons", "Buttons"],
  ["forms", "Forms"],
  ["badges", "Badges"],
  ["cards", "Cards"],
  ["patterns", "Patterns"],
  ["states", "States & motion"],
  ["a11y", "Accessibility"],
] as const

export default function DesignSystemPage() {
  return (
    <div className="container mx-auto px-4 py-6 sm:py-10">
      <Link href="/sitemap" className="mb-6 inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Site map
      </Link>

      <header className="mb-8 rounded-[2rem] bg-gradient-to-br from-green-950 via-green-900 to-green-700 p-6 text-white sm:p-10">
        <Badge className="mb-4 border-white/20 bg-white/10 text-green-50 hover:bg-white/10">Designer workspace</Badge>
        <h1 className="mb-3 text-3xl font-bold sm:text-5xl">Vela Design System</h1>
        <p className="max-w-2xl text-green-50/80">
          The single reference for how Vela looks. Every page is built from the tokens and components below — new
          screens should reuse them, not invent new values. Tokens live in <Spec>tailwind.config.ts</Spec> and{" "}
          <Spec>app/globals.css</Spec>; components in <Spec>components/ui</Spec>.
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-[200px_1fr]">
        {/* Side nav */}
        <nav aria-label="Design system sections" className="hidden lg:block">
          <ul className="sticky top-24 space-y-1 text-sm">
            {NAV.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="block rounded-full px-3 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 space-y-14">
          {/* PRINCIPLES */}
          <Section id="principles" title="Principles">
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ["Price first", "The cheapest price is the hero of every card. Big, green, tabular numbers."],
                ["Calm surface, bold moments", "Soft off-white pages and white cards; one dark-green hero and yellow accents carry the energy."],
                ["Rounded and friendly", "Pills for actions, 2xl for containers. No sharp corners."],
                ["Mobile first", "Design at 375px, then enhance. Touch targets ≥ 44px, lists swipe, nothing overflows."],
                ["One component, one look", "Use Button, Input, Card, Badge. New colors, fonts or components need a designer's decision here first."],
                ["Honest data", "Demo values are labelled in code and replaced before launch; never present invented savings as fact."],
              ].map(([t, d]) => (
                <Card key={t}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{t}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">{d}</CardContent>
                </Card>
              ))}
            </div>
          </Section>

          {/* COLOR */}
          <Section id="color" title="Color" note="Green is the brand; yellow is a highlight. Everything else is neutral.">
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Brand green scale</h3>
            <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {GREEN.map(([step, hex, use]) => (
                <div key={step} className="overflow-hidden rounded-2xl border bg-white shadow-card">
                  <div className="h-16" style={{ background: hex }} />
                  <div className="p-3">
                    <div className="text-sm font-semibold">green-{step}</div>
                    <div className="font-mono text-xs text-muted-foreground">{hex}</div>
                    <div className="mt-1 text-[11px] leading-snug text-muted-foreground">{use}</div>
                  </div>
                </div>
              ))}
            </div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Semantic tokens</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {SEMANTIC.map(([name, , hex, use]) => (
                <div key={name} className="flex items-center gap-3 rounded-2xl border bg-white p-3 shadow-card">
                  <span className="h-12 w-12 shrink-0 rounded-xl border" style={{ background: hex }} />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold">{name}</div>
                    <div className="font-mono text-xs text-muted-foreground">{hex}</div>
                    <div className="text-xs text-muted-foreground">{use}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Card className="border-green-200 bg-green-50 p-4 text-sm">
                <div className="mb-1 flex items-center gap-2 font-semibold text-green-800">
                  <Check className="h-4 w-4" /> Do
                </div>
                Text on white: foreground, muted-foreground, green-600+. White text on green-600+ or dark hero.
              </Card>
              <Card className="border-red-200 bg-red-50 p-4 text-sm">
                <div className="mb-1 flex items-center gap-2 font-semibold text-red-800">
                  <X className="h-4 w-4" /> Don&apos;t
                </div>
                Yellow text on white, green-400 and lighter for text, pure black, new hues without a role.
              </Card>
            </div>
          </Section>

          {/* TYPE */}
          <Section id="type" title="Typography" note="Inter for Latin/Spanish, Noto Sans Georgian for Georgian. Headings are tight (−0.02em) and balanced.">
            <Card>
              <CardContent className="divide-y p-0">
                {TYPE.map(([name, cls, use, sample]) => (
                  <div key={name} className="grid gap-2 p-4 sm:grid-cols-[110px_1fr] sm:items-center sm:gap-6">
                    <div>
                      <div className="text-sm font-semibold">{name}</div>
                      <div className="text-xs text-muted-foreground">{use}</div>
                    </div>
                    <div className="min-w-0">
                      <div className={`${cls} truncate`}>{sample}</div>
                      <Spec>{cls}</Spec>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </Section>

          {/* SHAPE */}
          <Section id="shape" title="Radius & shadow">
            <div className="mb-8 grid gap-3 sm:grid-cols-5">
              {RADIUS.map(([cls, use]) => (
                <div key={cls} className="rounded-2xl border bg-white p-3 shadow-card">
                  <div className={`${cls} mb-2 h-16 border-2 border-green-600 bg-green-50`} />
                  <Spec>{cls}</Spec>
                  <div className="mt-1 text-xs text-muted-foreground">{use}</div>
                </div>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-4">
              {SHADOWS.map(([cls, use]) => (
                <div key={cls} className={`${cls} rounded-2xl bg-white p-4`}>
                  <Spec>{cls}</Spec>
                  <div className="mt-2 text-xs text-muted-foreground">{use}</div>
                </div>
              ))}
            </div>
          </Section>

          {/* LAYOUT */}
          <Section id="spacing" title="Layout & spacing" note="4px base grid (Tailwind scale). Prefer these steps; avoid arbitrary values.">
            <div className="mb-6 grid gap-3 sm:grid-cols-3">
              {[
                ["Page container", "container mx-auto px-4 (max 1400px). Vertical py-4 sm:py-8."],
                ["Between sections", "mb-14 sm:mb-16 (56 / 64px)."],
                ["Inside cards", "p-4 (compact p-2 with image) · p-5/6 for forms."],
                ["Grid gaps", "gap-2.5 mobile · gap-4 desktop."],
                ["Breakpoints", "sm 640 · md 768 · lg 1024 · xl 1280 · 2xl 1400."],
                ["Header", "h-16, sticky, blurred background."],
              ].map(([t, d]) => (
                <Card key={t} className="p-4">
                  <div className="text-sm font-semibold">{t}</div>
                  <div className="mt-1 text-xs text-muted-foreground">{d}</div>
                </Card>
              ))}
            </div>
            <div className="flex items-end gap-2 rounded-2xl border bg-white p-4">
              {[1, 2, 3, 4, 6, 8, 12, 16].map((n) => (
                <div key={n} className="text-center">
                  <div className="mx-auto w-6 rounded bg-green-500" style={{ height: n * 4 }} />
                  <div className="mt-1 text-[10px] text-muted-foreground">{n * 4}</div>
                </div>
              ))}
            </div>
          </Section>

          {/* BUTTONS */}
          <Section id="buttons" title="Buttons" note="Pill-shaped. One primary action per view.">
            <Card>
              <CardContent className="space-y-6 p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <Button>Primary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="accent">Accent</Button>
                  <Button variant="destructive">Destructive</Button>
                  <Button variant="link">Link</Button>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button size="sm">Small</Button>
                  <Button>Default</Button>
                  <Button size="lg">Large</Button>
                  <Button size="icon" aria-label="Add to cart">
                    <ShoppingCart />
                  </Button>
                  <Button disabled>Disabled</Button>
                  <Button>
                    <Heart /> With icon
                  </Button>
                </div>
                <div className="text-xs text-muted-foreground">
                  <Spec>{"<Button variant=\"default|outline|secondary|ghost|accent|destructive|link\" size=\"sm|default|lg|icon\" />"}</Spec>
                  <br />
                  Primary: shop, add, confirm · Outline: secondary action · Ghost: toolbar/nav · Accent: promo only · Destructive: irreversible.
                </div>
              </CardContent>
            </Card>
          </Section>

          {/* FORMS */}
          <Section id="forms" title="Form fields" note="rounded-xl, h-11, white fill. Focus: green border + 4px soft ring.">
            <Card>
              <CardContent className="grid gap-5 p-5 sm:grid-cols-2">
                <label className="block text-sm font-medium">
                  Default
                  <Input className="mt-1.5" placeholder="you@example.com" />
                </label>
                <label className="block text-sm font-medium">
                  Disabled
                  <Input className="mt-1.5" placeholder="Not editable" disabled />
                </label>
                <label className="block text-sm font-medium">
                  Error
                  <Input className="mt-1.5 border-destructive focus-visible:ring-destructive/20" defaultValue="not-an-email" aria-invalid />
                  <span className="mt-1 block text-xs font-normal text-destructive">Enter a valid email address.</span>
                </label>
                <div>
                  <div className="mb-1.5 text-sm font-medium">With search icon</div>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input className="pl-10" placeholder="Search products…" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Section>

          {/* BADGES */}
          <Section id="badges" title="Badges & chips">
            <Card>
              <CardContent className="flex flex-wrap items-center gap-3 p-5">
                <Badge>Default</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="outline">Outline</Badge>
                <Badge variant="destructive">Destructive</Badge>
                <Badge className="border-transparent bg-accent text-accent-foreground hover:bg-accent">-25%</Badge>
                <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700">Mercadona</span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/15">
                  <span className="rounded-full bg-green-900 px-3 py-1">on dark</span>
                </span>
              </CardContent>
            </Card>
          </Section>

          {/* CARDS */}
          <Section id="cards" title="Cards" note="Card = rounded-2xl, 1px border, shadow-card. Interactive cards lift 4px and gain shadow-card-hover.">
            <div className="grid gap-4 sm:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Static card</CardTitle>
                  <CardDescription>Information only. No hover motion.</CardDescription>
                </CardHeader>
              </Card>
              <Card className="transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover">
                <CardHeader>
                  <CardTitle className="text-lg">Interactive card</CardTitle>
                  <CardDescription>Hover me — lifts and deepens the shadow.</CardDescription>
                </CardHeader>
              </Card>
              <Card className="border-green-200 bg-green-50">
                <CardHeader>
                  <CardTitle className="text-lg text-green-800">Highlight card</CardTitle>
                  <CardDescription className="text-green-700">Tips, success, onboarding.</CardDescription>
                </CardHeader>
              </Card>
            </div>
          </Section>

          {/* PATTERNS */}
          <Section id="patterns" title="Patterns" note="Reusable compositions from the home page.">
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Section header</h3>
            <div className="mb-8 rounded-2xl border bg-white p-5">
              <SectionHeader title="Today's Best Deals" subtitle="Biggest discounts across supermarkets right now" href="/deals" />
            </div>

            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Deal / product card</h3>
            <div className="mb-8 max-w-[220px]">
              <Card className="flex flex-col overflow-hidden p-2">
                <div className="relative overflow-hidden rounded-xl bg-muted/70">
                  <Badge className="absolute left-2 top-2 rounded-full border-transparent bg-accent px-2 font-bold text-accent-foreground hover:bg-accent">
                    -25%
                  </Badge>
                  <div className="flex h-36 items-center justify-center text-5xl">🥖</div>
                </div>
                <CardContent className="flex flex-col p-2 pt-3">
                  <h3 className="mb-2 text-sm font-semibold">Pan integral familiar</h3>
                  <div className="flex items-baseline gap-2">
                    <p className="text-lg font-bold tracking-tight text-green-700">€1.15</p>
                    <p className="text-xs text-muted-foreground line-through">€1.53</p>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                    <span className="rounded-full bg-green-50 px-2 py-0.5 font-semibold text-green-700">Alcampo</span>
                    <span className="flex items-center text-muted-foreground">
                      <Tag className="mr-1 h-3 w-3" />2 days
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>

            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Dark hero surface</h3>
            <div className="rounded-[2rem] bg-gradient-to-br from-green-950 via-green-900 to-green-700 p-8 text-center text-white">
              <div className="text-3xl font-bold sm:text-4xl">
                Headline. <span className="text-accent">Emphasis.</span>
              </div>
              <p className="mt-2 text-sm text-green-50/80">bg-gradient-to-br from-green-950 via-green-900 to-green-700 · accent for one phrase only</p>
            </div>
          </Section>

          {/* STATES & MOTION */}
          <Section id="states" title="States & motion">
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ["Hover", "Cards lift (-translate-y-1) · buttons darken, primary adds green glow · rows tint to muted."],
                ["Focus", "Inputs: green border + ring-4/15. Everything else: 2px green ring with offset. Menu rows: background only."],
                ["Pressed", "Buttons scale to 0.98."],
                ["Loading", "Show '—' or muted skeletons; never an empty gap. Counts animate in, no spinners on text."],
                ["Empty", "One sentence of what's missing + one action. Never a blank card."],
                ["Motion", "150–200 ms ease-out. Respect prefers-reduced-motion (already global)."],
              ].map(([t, d]) => (
                <Card key={t} className="p-4">
                  <div className="text-sm font-semibold">{t}</div>
                  <div className="mt-1 text-sm text-muted-foreground">{d}</div>
                </Card>
              ))}
            </div>
          </Section>

          {/* A11Y */}
          <Section id="a11y" title="Accessibility (WCAG 2.1 AA)">
            <Card>
              <CardContent className="grid gap-3 p-5 text-sm sm:grid-cols-2">
                {[
                  "Text contrast ≥ 4.5:1 (large text ≥ 3:1). Verified: green-600 on white 5.2:1.",
                  "Touch targets ≥ 44×44px on mobile (icon buttons are h-10 + spacing).",
                  "Every control reachable and visible by keyboard; never remove focus without a replacement.",
                  "Images have meaningful alt; decorative ones aria-hidden or alt=\"\".",
                  "Inputs have a visible label; errors are text, not color alone.",
                  "Georgian text must be checked in Noto Sans Georgian at every size.",
                ].map((t) => (
                  <div key={t} className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                    <span>{t}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </Section>

          <Card className="border-dashed p-5 text-sm text-muted-foreground">
            <div className="mb-1 font-semibold text-foreground">Rollout status</div>
            Applied so far: tokens, buttons, inputs, cards, tabs, header, home page, search (results + filters), product page, shopping list, checkout & payment (with step indicator), blog & recipe pages, settings & contribution center, saved lists, favorites, saved recipes, orders, partner program & dashboards, admin pages, footer, mobile menu.
            Also done: mobile menu, Shop-this-recipe panel, My Fridge. Next: remaining pages (about, contact, blog/new, list/share, pricing, auth). Track in <Spec>docs/STATUS.md</Spec>.
          </Card>
        </div>
      </div>
    </div>
  )
}
