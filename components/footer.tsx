import Link from "next/link"
import { Facebook, Twitter, Instagram, Youtube, Mail, Phone } from "lucide-react"
import Logo from "@/components/logo"
import AppStoreButtons from "@/components/app-store-buttons"

const QUICK_LINKS = [
  { href: "/search", label: "Search Products" },
  { href: "/categories", label: "Categories" },
  { href: "/deals", label: "Deals & Offers" },
  { href: "/markets", label: "Supermarkets" },
  { href: "/blog", label: "Recipe Blog" },
  { href: "/pricing", label: "Pricing Plans" },
  { href: "/partner-program", label: "Partner Program" },
]

const HELP_LINKS = [
  { href: "/about", label: "About VELA" },
  { href: "/contact", label: "Contact Us" },
  { href: "/contact", label: "FAQ" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/sitemap", label: "Site Map" },
]

const SOCIALS = [
  { href: "https://facebook.com", label: "Facebook", Icon: Facebook },
  { href: "https://twitter.com", label: "Twitter", Icon: Twitter },
  { href: "https://instagram.com", label: "Instagram", Icon: Instagram },
  { href: "https://youtube.com", label: "YouTube", Icon: Youtube },
]

const linkClass =
  "inline-block rounded-sm text-green-100/80 transition-colors hover:text-white focus-visible:text-white"

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="mt-8 bg-green-950 text-green-50">
      <div className="container mx-auto px-4 py-12 sm:py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="inline-block rounded-xl bg-white px-3 py-2">
              <Logo size="md" variant="default" withText asLink={false} />
            </Link>
            <p className="max-w-xs text-sm text-green-100/80">
              VELA helps you compare prices across Spanish supermarkets to find the best deals and save money on your
              grocery shopping.
            </p>
            <div className="flex gap-3">
              {SOCIALS.map(({ href, label, Icon }) => (
                <Link
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-green-50 transition-colors hover:bg-yellow-300 hover:text-green-950"
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  <span className="sr-only">{label}</span>
                </Link>
              ))}
            </div>
          </div>

          <nav aria-label="Quick links">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Quick Links</h3>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className={linkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Help and support">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Help & Support</h3>
            <ul className="space-y-2.5">
              {HELP_LINKS.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className={linkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Download Our App</h3>
            <p className="text-sm text-green-100/80">
              Get the VELA app for a better shopping experience on your mobile device.
            </p>
            <AppStoreButtons />
            <div className="space-y-2 pt-2 text-sm">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-yellow-300" aria-hidden="true" />
                <a href="mailto:info@vela.com" className={linkClass}>
                  info@vela.com
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-yellow-300" aria-hidden="true" />
                <a href="tel:+34900123456" className={linkClass}>
                  +34 900 123 456
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 md:flex-row md:items-center">
          <div className="space-y-1">
            <p className="text-sm text-green-100/80">&copy; {currentYear} VELA. All rights reserved.</p>
            <p className="text-xs text-green-100/70">
              Product data and photos:{" "}
              <a
                href="https://world.openfoodfacts.org"
                className="underline hover:text-white"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open Food Facts
              </a>{" "}
              (ODbL, CC BY-SA). Prices: partner stores and{" "}
              <a
                href="https://prices.openfoodfacts.org"
                className="underline hover:text-white"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open Prices
              </a>
              .
            </p>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <Link href="/privacy" className={linkClass}>
              Privacy
            </Link>
            <Link href="/terms" className={linkClass}>
              Terms
            </Link>
            <Link href="/privacy" className={linkClass}>
              Cookies
            </Link>
            <Link href="/sitemap" className={linkClass}>
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
