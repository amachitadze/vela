"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Logo } from "@/components/logo"
import { Copy, Check, AlertCircle, Info, CheckCircle, XCircle } from "lucide-react"

export function BrandInfoPanel() {
  const [copied, setCopied] = useState<string | null>(null)

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <Tabs defaultValue="colors" className="w-full">
      <TabsList className="mb-8 grid w-full grid-cols-2 md:grid-cols-5">
        <TabsTrigger value="colors">Colors</TabsTrigger>
        <TabsTrigger value="typography">Typography</TabsTrigger>
        <TabsTrigger value="logo">Logo</TabsTrigger>
        <TabsTrigger value="components">Components</TabsTrigger>
        <TabsTrigger value="icons">Icons</TabsTrigger>
      </TabsList>

      {/* Colors Tab */}
      <TabsContent value="colors" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Color Palette</CardTitle>
            <CardDescription>
              The VELA brand uses a clean, vibrant color palette centered around our primary green.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Primary Colors</h3>
                <div className="space-y-3">
                  {[
                    { name: "Primary", value: "#1c9f4d", variable: "--primary", class: "bg-primary" },
                    { name: "Primary Light", value: "#4ad077", variable: "--primary-light", class: "bg-primary-light" },
                    { name: "Primary Dark", value: "#107a3a", variable: "--primary-dark", class: "bg-primary-dark" },
                  ].map((color) => (
                    <div key={color.name} className="flex items-center gap-3">
                      <div className={`h-12 w-12 rounded-md ${color.class}`}></div>
                      <div className="flex-1">
                        <p className="font-medium">{color.name}</p>
                        <p className="text-sm text-muted-foreground">{color.value}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => copyToClipboard(color.value, color.value)}
                        title={`Copy ${color.value}`}
                      >
                        {copied === color.value ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Accent & Neutral Colors</h3>
                <div className="space-y-3">
                  {[
                    { name: "Accent", value: "#FFD447", variable: "--accent", class: "bg-accent" },
                    { name: "Neutral", value: "#f8f8f8", variable: "--neutral", class: "bg-neutral" },
                    { name: "Text Main", value: "#1A1A1A", variable: "--text-main", class: "bg-neutral-foreground" },
                  ].map((color) => (
                    <div key={color.name} className="flex items-center gap-3">
                      <div className={`h-12 w-12 rounded-md ${color.class}`}></div>
                      <div className="flex-1">
                        <p className="font-medium">{color.name}</p>
                        <p className="text-sm text-muted-foreground">{color.value}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => copyToClipboard(color.value, color.value)}
                        title={`Copy ${color.value}`}
                      >
                        {copied === color.value ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-4">
              <h3 className="text-lg font-medium">Usage Guidelines</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <Card className="border-green-200 bg-green-50">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center text-base">
                      <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                      Do
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm">
                    <ul className="list-inside list-disc space-y-1">
                      <li>Use primary green for main CTAs and important UI elements</li>
                      <li>Use accent yellow sparingly for highlights and attention-grabbing elements</li>
                      <li>Maintain proper contrast ratios for accessibility</li>
                    </ul>
                  </CardContent>
                </Card>

                <Card className="border-red-200 bg-red-50">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center text-base">
                      <XCircle className="mr-2 h-5 w-5 text-red-500" />
                      Don't
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm">
                    <ul className="list-inside list-disc space-y-1">
                      <li>Use colors outside the brand palette for main UI elements</li>
                      <li>Overuse the accent yellow as it can be visually overwhelming</li>
                      <li>Create low-contrast text combinations that harm readability</li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Typography Tab */}
      <TabsContent value="typography" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Typography System</CardTitle>
            <CardDescription>
              VELA uses a dual-font system with Playfair Display for headings and Inter for body text.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Headings (Playfair Display)</h3>
                <div className="space-y-6 rounded-lg border p-4">
                  <div>
                    <h1 className="font-heading text-4xl font-bold">Heading 1</h1>
                    <p className="text-sm text-muted-foreground">Font: Playfair Display, 2.5rem (40px), Weight: 700</p>
                  </div>
                  <div>
                    <h2 className="font-heading text-3xl font-bold">Heading 2</h2>
                    <p className="text-sm text-muted-foreground">Font: Playfair Display, 2rem (32px), Weight: 700</p>
                  </div>
                  <div>
                    <h3 className="font-heading text-2xl font-bold">Heading 3</h3>
                    <p className="text-sm text-muted-foreground">Font: Playfair Display, 1.5rem (24px), Weight: 700</p>
                  </div>
                  <div>
                    <h4 className="font-heading text-xl font-bold">Heading 4</h4>
                    <p className="text-sm text-muted-foreground">Font: Playfair Display, 1.25rem (20px), Weight: 700</p>
                  </div>
                  <div>
                    <h5 className="font-heading text-lg font-bold">Heading 5</h5>
                    <p className="text-sm text-muted-foreground">
                      Font: Playfair Display, 1.125rem (18px), Weight: 700
                    </p>
                  </div>
                  <div>
                    <h6 className="font-heading text-base font-bold">Heading 6</h6>
                    <p className="text-sm text-muted-foreground">Font: Playfair Display, 1rem (16px), Weight: 700</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Body Text (Inter)</h3>
                <div className="space-y-6 rounded-lg border p-4">
                  <div>
                    <p className="text-xl">Large Text</p>
                    <p className="text-sm text-muted-foreground">Font: Inter, 1.25rem (20px), Weight: 400</p>
                  </div>
                  <div>
                    <p className="text-base">Body Text</p>
                    <p className="text-sm text-muted-foreground">Font: Inter, 1rem (16px), Weight: 400</p>
                  </div>
                  <div>
                    <p className="text-sm">Small Text</p>
                    <p className="text-sm text-muted-foreground">Font: Inter, 0.875rem (14px), Weight: 400</p>
                  </div>
                  <div>
                    <p className="text-xs">Extra Small Text</p>
                    <p className="text-sm text-muted-foreground">Font: Inter, 0.75rem (12px), Weight: 400</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Font Weights</h3>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-lg border p-4">
                    <p className="font-normal">Regular (400)</p>
                    <p className="text-sm text-muted-foreground">Normal text weight</p>
                  </div>
                  <div className="rounded-lg border p-4">
                    <p className="font-medium">Medium (500)</p>
                    <p className="text-sm text-muted-foreground">Slightly emphasized text</p>
                  </div>
                  <div className="rounded-lg border p-4">
                    <p className="font-bold">Bold (700)</p>
                    <p className="text-sm text-muted-foreground">Strong emphasis</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Logo Tab */}
      <TabsContent value="logo" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Logo Variants</CardTitle>
            <CardDescription>
              The VELA logo is available in multiple variants for different contexts and backgrounds.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-8 md:grid-cols-2">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Full Logo</h3>
                <div className="flex h-32 items-center justify-center rounded-lg border p-4">
                  <Logo asLink={false} className="h-12" />
                </div>
                <p className="text-sm text-muted-foreground">
                  The full logo should be used in headers, footers, and other primary brand touchpoints.
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Icon Only</h3>
                <div className="flex h-32 items-center justify-center rounded-lg border p-4">
                  <Logo withText={false} asLink={false} className="h-12 w-12" />
                </div>
                <p className="text-sm text-muted-foreground">
                  The icon-only version is ideal for mobile navigation, favicons, and space-constrained areas.
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Light Version (for dark backgrounds)</h3>
                <div className="flex h-32 items-center justify-center rounded-lg border bg-gray-900 p-4">
                  <Logo variant="light" asLink={false} className="h-12" />
                </div>
                <p className="text-sm text-muted-foreground">
                  The light version should be used on dark backgrounds for optimal visibility.
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Dark Version (for light backgrounds)</h3>
                <div className="flex h-32 items-center justify-center rounded-lg border bg-gray-100 p-4">
                  <Logo variant="dark" asLink={false} className="h-12" />
                </div>
                <p className="text-sm text-muted-foreground">
                  The dark version should be used on light backgrounds for optimal visibility.
                </p>
              </div>
            </div>

            <div className="mt-8 space-y-4">
              <h3 className="text-lg font-medium">Logo Usage Guidelines</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <Card className="border-green-200 bg-green-50">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center text-base">
                      <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                      Do
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm">
                    <ul className="list-inside list-disc space-y-1">
                      <li>Maintain clear space around the logo (at least equal to the height of the icon)</li>
                      <li>Use the appropriate version for the background color</li>
                      <li>Scale the logo proportionally to maintain its integrity</li>
                    </ul>
                  </CardContent>
                </Card>

                <Card className="border-red-200 bg-red-50">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center text-base">
                      <XCircle className="mr-2 h-5 w-5 text-red-500" />
                      Don't
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm">
                    <ul className="list-inside list-disc space-y-1">
                      <li>Stretch or distort the logo</li>
                      <li>Change the logo colors outside of the approved variants</li>
                      <li>Add effects like shadows or gradients to the logo</li>
                      <li>Place the logo on busy backgrounds that reduce visibility</li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Components Tab */}
      <TabsContent value="components" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>UI Components</CardTitle>
            <CardDescription>
              VELA uses consistent component styles across the platform for a cohesive user experience.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Buttons</h3>
                <div className="flex flex-wrap gap-4 rounded-lg border p-4">
                  <div className="space-y-2">
                    <Button>Primary Button</Button>
                    <p className="text-sm text-muted-foreground">Primary CTA</p>
                  </div>
                  <div className="space-y-2">
                    <Button variant="outline">Secondary Button</Button>
                    <p className="text-sm text-muted-foreground">Secondary CTA</p>
                  </div>
                  <div className="space-y-2">
                    <Button variant="ghost">Ghost Button</Button>
                    <p className="text-sm text-muted-foreground">Subtle action</p>
                  </div>
                  <div className="space-y-2">
                    <Button variant="link">Link Button</Button>
                    <p className="text-sm text-muted-foreground">Text link</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Cards</h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Card Title</CardTitle>
                      <CardDescription>Card description text goes here.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p>This is the standard card component with header and content sections.</p>
                    </CardContent>
                  </Card>
                  <div className="space-y-2">
                    <p className="font-medium">Card Specifications:</p>
                    <ul className="list-inside list-disc text-sm">
                      <li>Border radius: 8px-16px</li>
                      <li>Shadow: soft (low elevation)</li>
                      <li>Padding: p-4 to p-6</li>
                      <li>Background: White or neutral</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Visual Identity Tokens</h3>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-lg border p-4">
                    <div className="mb-2 h-16 rounded-lg bg-neutral shadow-sm"></div>
                    <p className="font-medium">Border Radius</p>
                    <p className="text-sm text-muted-foreground">8px-16px (rounded-lg to rounded-2xl)</p>
                  </div>
                  <div className="rounded-lg border p-4">
                    <div className="mb-2 h-16 rounded-lg bg-white shadow-sm"></div>
                    <p className="font-medium">Shadows</p>
                    <p className="text-sm text-muted-foreground">Soft, low elevation (shadow-sm)</p>
                  </div>
                  <div className="rounded-lg border p-4">
                    <div className="mb-2 h-16 rounded-lg border-2 border-dashed border-gray-200 p-4"></div>
                    <p className="font-medium">Spacing</p>
                    <p className="text-sm text-muted-foreground">Consistent padding (p-4, gap-4)</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Icons Tab */}
      <TabsContent value="icons" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Iconography</CardTitle>
            <CardDescription>
              VELA uses outline-style icons with consistent sizing and styling across the platform.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Icon Style Guidelines</h3>
                <div className="rounded-lg border p-4">
                  <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                    <div className="flex flex-col items-center gap-2">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral">
                        <AlertCircle className="h-6 w-6 text-primary" strokeWidth={1.5} />
                      </div>
                      <p className="text-sm">Alert</p>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral">
                        <Info className="h-6 w-6 text-primary" strokeWidth={1.5} />
                      </div>
                      <p className="text-sm">Info</p>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral">
                        <CheckCircle className="h-6 w-6 text-primary" strokeWidth={1.5} />
                      </div>
                      <p className="text-sm">Success</p>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral">
                        <XCircle className="h-6 w-6 text-primary" strokeWidth={1.5} />
                      </div>
                      <p className="text-sm">Error</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Icon Specifications</h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2 rounded-lg border p-4">
                    <p className="font-medium">Style</p>
                    <ul className="list-inside list-disc text-sm">
                      <li>Outline style (not filled)</li>
                      <li>Stroke width: 1.5px</li>
                      <li>Rounded edges</li>
                      <li>Consistent visual weight</li>
                    </ul>
                  </div>
                  <div className="space-y-2 rounded-lg border p-4">
                    <p className="font-medium">Sizing</p>
                    <ul className="list-inside list-disc text-sm">
                      <li>Small: 16x16px (h-4 w-4)</li>
                      <li>Medium: 20x20px (h-5 w-5)</li>
                      <li>Large: 24x24px (h-6 w-6)</li>
                      <li>Maximum: 48x48px</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Icon Usage Guidelines</h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <Card className="border-green-200 bg-green-50">
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center text-base">
                        <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                        Do
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm">
                      <ul className="list-inside list-disc space-y-1">
                        <li>Use icons consistently across the platform</li>
                        <li>Maintain proper sizing and spacing</li>
                        <li>Use icons to enhance understanding, not replace text</li>
                        <li>Ensure icons have appropriate labels or tooltips for accessibility</li>
                      </ul>
                    </CardContent>
                  </Card>

                  <Card className="border-red-200 bg-red-50">
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center text-base">
                        <XCircle className="mr-2 h-5 w-5 text-red-500" />
                        Don't
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm">
                      <ul className="list-inside list-disc space-y-1">
                        <li>Mix icon styles (outline and filled)</li>
                        <li>Use icons that are too complex or detailed</li>
                        <li>Resize icons disproportionately</li>
                        <li>Use icons without clear meaning or context</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}
