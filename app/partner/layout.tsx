import Link from "next/link"
import { Monitor } from "lucide-react"

/**
 * Store and admin workspaces are built for a computer or tablet. Phones are for shoppers, so a short
 * notice replaces the workspace there instead of a cramped version of it.
 */
export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="container mx-auto px-4 py-12 md:hidden">
        <div className="rounded-3xl border bg-white p-8 text-center shadow-soft">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-700">
            <Monitor className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mb-2 text-xl font-bold">Open this on a computer or tablet</h1>
          <p className="mb-6 text-muted-foreground">
            Store and admin tools need a larger screen. On your phone, Vela is built for comparing prices and shopping.
          </p>
          <div className="flex flex-col gap-2">
            <Link href="/search" className="rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground">
              Search products
            </Link>
            <Link href="/" className="rounded-full px-5 py-3 font-semibold text-primary hover:bg-green-50">
              Back to home
            </Link>
          </div>
        </div>
      </div>
      <div className="hidden md:block">{children}</div>
    </>
  )
}
