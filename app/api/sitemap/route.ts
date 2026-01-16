import { NextResponse } from "next/server"

export async function GET() {
  // This is a dynamic sitemap generator that could be used instead of a static sitemap.xml
  // It allows for dynamic generation of sitemap entries based on database content

  const baseUrl = "https://vela.com"

  // Core pages that don't change frequently
  const staticPages = [
    "",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/sitemap",
    "/categories",
    "/deals",
    "/markets",
    "/blog",
    "/pricing",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date().toISOString(),
    changeFrequency: "monthly",
    priority: path === "" ? 1.0 : 0.8,
  }))

  // In a real implementation, you would fetch dynamic content from your database
  // For example, products, blog posts, etc.
  // const products = await db.products.findMany();
  // const productPages = products.map(product => ({
  //   url: `${baseUrl}/product/${product.id}`,
  //   lastModified: product.updatedAt,
  //   changeFrequency: 'weekly',
  //   priority: 0.7,
  // }));

  // Combine all pages
  const pages = [
    ...staticPages,
    // ...productPages,
  ]

  // Generate XML
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${pages
    .map(
      (page) => `
  <url>
    <loc>${page.url}</loc>
    <lastmod>${page.lastModified}</lastmod>
    <changefreq>${page.changeFrequency}</changefreq>
    <priority>${page.priority}</priority>
  </url>
  `,
    )
    .join("")}
</urlset>`

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml",
    },
  })
}
