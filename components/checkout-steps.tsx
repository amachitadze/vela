import { Check } from "lucide-react"

const STEPS = ["List", "Checkout", "Payment"] as const

/** Progress indicator for the buying flow. `current` is 0-based (0 = List, 1 = Checkout, 2 = Payment). */
export default function CheckoutSteps({ current }: { current: 0 | 1 | 2 }) {
  return (
    <ol className="mb-8 flex items-center gap-2" aria-label="Checkout progress">
      {STEPS.map((label, i) => {
        const done = i < current
        const active = i === current
        return (
          <li key={label} className="flex flex-1 items-center gap-2 last:flex-none" aria-current={active ? "step" : undefined}>
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors ${
                done
                  ? "bg-green-600 text-white"
                  : active
                    ? "bg-green-600 text-white ring-4 ring-green-100"
                    : "bg-muted text-muted-foreground"
              }`}
            >
              {done ? <Check className="h-4 w-4" aria-hidden="true" /> : i + 1}
            </span>
            <span className={`text-sm ${active ? "font-semibold" : done ? "font-medium" : "text-muted-foreground"}`}>{label}</span>
            {i < STEPS.length - 1 && <span aria-hidden="true" className={`h-0.5 flex-1 rounded-full ${done ? "bg-green-600" : "bg-border"}`} />}
          </li>
        )
      })}
    </ol>
  )
}
