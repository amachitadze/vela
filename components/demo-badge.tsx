import { FlaskConical } from "lucide-react"

/** Marks numbers that are illustrative demo data, not real traffic or revenue. */
export default function DemoBadge({ label = "Demo data", className = "" }: { label?: string; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2.5 py-1 text-xs font-semibold text-yellow-900 ring-1 ring-yellow-300 ${className}`}
      title="Illustrative numbers for the demo. They are not real traffic, sales or revenue."
    >
      <FlaskConical className="h-3 w-3" aria-hidden="true" />
      {label}
    </span>
  )
}
