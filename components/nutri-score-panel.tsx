import { ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"

// Official Nutri-Score colours
const GRADES = [
  { g: "a", color: "#038141" },
  { g: "b", color: "#85BB2F" },
  { g: "c", color: "#FECB02" },
  { g: "d", color: "#EE8100" },
  { g: "e", color: "#E63E11" },
]

const MEANING: Record<string, string> = {
  a: "Very good nutritional quality",
  b: "Good nutritional quality",
  c: "Average nutritional quality",
  d: "Poor nutritional quality",
  e: "Low nutritional quality",
}

/** Real Nutri-Score (A–E) from Open Food Facts. */
export default function NutriScorePanel({ grade, barcode }: { grade?: string | null; barcode?: string }) {
  const g = grade?.toLowerCase()
  const known = g && MEANING[g]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="mb-1 font-medium">Nutri-Score</h3>
          <p className="text-sm text-muted-foreground">
            {known ? MEANING[g] : "Nutri-Score isn't available for this product yet."}
          </p>
        </div>
        <div className="flex items-end gap-1" role="img" aria-label={known ? `Nutri-Score ${g!.toUpperCase()}` : "Nutri-Score not available"}>
          {GRADES.map(({ g: letter, color }) => {
            const active = letter === g
            return (
              <span
                key={letter}
                className={`flex items-center justify-center rounded-md font-bold uppercase text-white transition-all ${
                  active ? "h-14 w-12 text-2xl shadow-md" : "h-10 w-9 text-base opacity-35"
                }`}
                style={{ backgroundColor: color }}
              >
                {letter}
              </span>
            )
          })}
        </div>
      </div>

      <div className="border-t pt-4">
        <h3 className="mb-2 font-medium">About Nutri-Score</h3>
        <p className="mb-4 text-sm text-muted-foreground">
          Nutri-Score is the front-of-pack nutrition label used in Spain and across Europe. It rates a product from A
          (best) to E based on energy, sugars, saturated fat, salt, fibre, protein and fruit/vegetable content per 100 g.
          Source: Open Food Facts.
        </p>
        {barcode && (
          <Button asChild variant="outline">
            <a href={`https://world.openfoodfacts.org/product/${barcode}`} target="_blank" rel="noopener noreferrer">
              View on Open Food Facts
              <ExternalLink className="ml-2 h-3 w-3" aria-hidden="true" />
            </a>
          </Button>
        )}
      </div>
    </div>
  )
}
