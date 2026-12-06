import type { Metadata } from "next"
import { BrandInfoPanel } from "@/components/brand-info-panel"

export const metadata: Metadata = {
  title: "VELA Brand Guidelines | Admin",
  description: "Brand guidelines and visual identity for VELA",
}

export default function BrandPage() {
  return (
    <main className="container mx-auto px-4 py-6 sm:py-8">
      <h1 className="mb-6 text-3xl font-bold">VELA Brand Guidelines</h1>
      <p className="mb-8 text-muted-foreground">
        This page displays all brand elements and guidelines for consistent implementation across the platform.
      </p>
      <BrandInfoPanel />
    </main>
  )
}
