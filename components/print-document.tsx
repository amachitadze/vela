"use client"

import { useEffect, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"

/**
 * A clean, print-only document for a page.
 *
 * While it is mounted, the browser's print / "Save as PDF" shows only this document
 * (no header, footer, buttons, comments or tabs). On screen it is invisible.
 * Works for the page's own Print button and for Ctrl/Cmd+P alike.
 * The CSS lives in app/globals.css (`#print-root`, `body.has-print-doc`).
 */
export default function PrintDocument({
  title,
  subtitle,
  note,
  children,
}: {
  title: string
  subtitle?: string
  /** Small grey line at the bottom, e.g. "Sample data" or "Prices may change". */
  note?: string
  children: ReactNode
}) {
  const [root, setRoot] = useState<HTMLElement | null>(null)

  useEffect(() => {
    const node = document.createElement("div")
    node.id = "print-root"
    document.body.appendChild(node)
    document.body.classList.add("has-print-doc")
    setRoot(node)
    return () => {
      document.body.classList.remove("has-print-doc")
      node.remove()
    }
  }, [])

  if (!root) return null

  const printed = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })

  return createPortal(
    <article className="mx-auto max-w-[180mm] text-[11pt] leading-snug text-black">
      <header className="mb-5 flex items-end justify-between border-b-2 border-black pb-2">
        <div>
          <p className="text-[9pt] font-bold uppercase tracking-widest">Vela</p>
          <h1 className="text-[20pt] font-bold leading-tight">{title}</h1>
          {subtitle && <p className="mt-0.5 text-[10pt] text-neutral-700">{subtitle}</p>}
        </div>
        <p className="text-[9pt] text-neutral-700">{printed}</p>
      </header>
      {children}
      <footer className="mt-6 border-t pt-2 text-[8.5pt] text-neutral-600">
        {note && <p>{note}</p>}
        <p>
          Printed from Vela · {typeof window !== "undefined" ? window.location.host + window.location.pathname : ""}
        </p>
      </footer>
    </article>,
    root,
  )
}

/** Marks the whole page as the document to print: site header, footer and pop-ups are hidden in print. */
export function PrintPageMode() {
  useEffect(() => {
    document.body.classList.add("print-page")
    return () => document.body.classList.remove("print-page")
  }, [])
  return null
}
