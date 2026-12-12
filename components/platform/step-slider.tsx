"use client"

import Link from "next/link"
import { useRef, useState } from "react"
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react"

import { Button } from "@/components/ui/button"
import { UI, pick, type Lang, type Step } from "@/lib/platform-content"

/** Step-by-step slider: screenshot on one side, explanation and a link to the live demo on the other. */
export default function StepSlider({ steps, lang, label }: { steps: Step[]; lang: Lang; label: string }) {
  const [i, setI] = useState(0)
  const touch = useRef<number | null>(null)
  const go = (n: number) => setI((n + steps.length) % steps.length)
  const s = steps[i]

  return (
    <>
    {/* Print: all steps one after another instead of the carousel */}
    <ol className="hidden space-y-4 print:block">
      {steps.map((step, n) => (
        <li key={n} className="grid grid-cols-[55mm_1fr] items-start gap-4 break-inside-avoid">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={step.image} alt="" className="w-full rounded border" />
          <div>
            <h3 className="text-[12pt] font-bold">{pick(step.title, lang)}</h3>
            <p className="text-[10.5pt]">{pick(step.text, lang)}</p>
          </div>
        </li>
      ))}
    </ol>
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(i + 1)
        if (e.key === "ArrowLeft") go(i - 1)
      }}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return
        const dx = e.changedTouches[0].clientX - touch.current
        if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1))
        touch.current = null
      }}
      className="rounded-3xl border bg-white p-4 shadow-soft print:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-6"
    >
      <div className="grid items-center gap-6 lg:grid-cols-[1.35fr_1fr]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={s.image} alt={pick(s.title, lang)} width={800} height={506} className="w-full rounded-2xl border bg-muted object-cover shadow-sm" loading="lazy" />
        <div aria-live="polite">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-green-700">
            {i + 1} / {steps.length}
          </p>
          <h3 className="mb-2 text-2xl font-bold tracking-tight">{pick(s.title, lang)}</h3>
          <p className="mb-4 text-muted-foreground">{pick(s.text, lang)}</p>
          {s.href && (
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href={s.href} target="_blank">
                  {pick(UI.openLive, lang)} <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              {s.login && <span className="text-xs text-muted-foreground">{pick(UI.needsLogin, lang)}</span>}
            </div>
          )}
        </div>
      </div>
      <div className="mt-5 flex items-center justify-between gap-3">
        <Button variant="outline" size="icon" onClick={() => go(i - 1)} aria-label={pick(UI.prev, lang)}>
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </Button>
        <div className="flex flex-wrap justify-center gap-2" role="tablist" aria-label={label}>
          {steps.map((x, n) => (
            <button
              key={n}
              role="tab"
              aria-selected={n === i}
              aria-label={pick(x.title, lang)}
              onClick={() => setI(n)}
              className={`h-2.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${n === i ? "w-8 bg-green-600" : "w-2.5 bg-gray-300 hover:bg-gray-400"}`}
            />
          ))}
        </div>
        <Button variant="outline" size="icon" onClick={() => go(i + 1)} aria-label={pick(UI.next, lang)}>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
    </>
  )
}
