import type React from "react"
import type { Metadata } from "next"
import { Inter, Noto_Sans_Georgian } from "next/font/google"
import "./globals.css"
import Header from "@/components/header"
import Footer from "@/components/footer"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import PWAInstallPrompt from "@/components/pwa-install-prompt"
import { CatalogProvider } from "@/components/catalog-provider"
import UserSync from "@/components/user-sync"

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
})

// Georgian script is not covered by Inter
const notoGeorgian = Noto_Sans_Georgian({
  subsets: ["georgian"],
  variable: "--font-georgian",
  display: "swap",
})

export const metadata: Metadata = {
  title: "VELA - Spanish Supermarket Price Comparison",
  description: "Compare prices across major Spanish supermarkets and save money on your grocery shopping with VELA",
  keywords: "price comparison, supermarket, grocery, Spain, save money, VELA, shopping",
  authors: [{ name: "VELA Team" }],
  creator: "VELA",
  publisher: "VELA",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://vela.com"),
  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/en-US",
      "es-ES": "/es-ES",
    },
  },
  openGraph: {
    title: "VELA - Save on Your Grocery Shopping",
    description: "Compare prices across major Spanish supermarkets and save money on your grocery shopping",
    url: "https://vela.com",
    siteName: "VELA",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "VELA - Spanish Supermarket Price Comparison",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VELA - Save on Your Grocery Shopping",
    description: "Compare prices across major Spanish supermarkets and save money on your grocery shopping",
    images: ["/images/twitter-image.jpg"],
    creator: "@vela",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    other: [
      {
        rel: "mask-icon",
        url: "/safari-pinned-tab.svg",
      },
    ],
  },
  manifest: "/manifest.json",
  verification: {
    google: "google-site-verification-code",
  },
  generator: "v0.dev",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="VELA" />
        <meta name="application-name" content="VELA" />
        <meta name="msapplication-TileColor" content="#1c9f4d" />
        <meta name="theme-color" content="#1c9f4d" />

        <link rel="apple-touch-icon" sizes="152x152" href="/icons/icon-152x152.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192x192.png" />
        <link rel="icon" type="image/png" sizes="512x512" href="/icons/icon-512x512.png" />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "VELA",
              url: "https://vela.com",
              logo: "https://vela.com/logo.png",
              sameAs: ["https://facebook.com/velaapp", "https://twitter.com/vela", "https://instagram.com/vela"],
              description:
                "Compare prices across major Spanish supermarkets and save money on your grocery shopping with VELA",
            }),
          }}
        />
      </head>
      <body className={`${inter.variable} ${notoGeorgian.variable} font-sans`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          <div className="app-shell flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">
              <CatalogProvider>{children}</CatalogProvider>
            </main>
            <Footer />
          </div>
          <UserSync />
          <Toaster />
          <PWAInstallPrompt />
        </ThemeProvider>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js')
                    .then(function(registration) {
                      console.log('[v0] SW registered: ', registration);
                    })
                    .catch(function(registrationError) {
                      console.log('[v0] SW registration failed: ', registrationError);
                    });
                });
              }
            `,
          }}
        />
      </body>
    </html>
  )
}
