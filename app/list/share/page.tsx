"use client"

import { useState } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  LinkIcon,
  FileJson,
  FileSpreadsheetIcon as FileCsv,
  Copy,
  Printer,
  FileText,
  Users,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import QRCodeDisplay from "@/components/qr-code-display"
import { useToast } from "@/components/ui/use-toast"
import { useAppStore } from "@/lib/store"

export default function ShareListPage() {
  const [collaborativeEditing, setCollaborativeEditing] = useState(false)
  const { toast } = useToast()
  const { getShoppingListAsText } = useAppStore()

  const shareUrl = "https://compareprecios.app/shared-list/abc123"
  const collaborativeUrl = "https://compareprecios.app/shared-list/abc123/edit"

  const handleCopyLink = () => {
    navigator.clipboard.writeText(collaborativeEditing ? collaborativeUrl : shareUrl)
    toast({
      title: "Link copied",
      description: "The sharing link has been copied to your clipboard.",
    })
  }

  const handleCopyText = () => {
    navigator.clipboard.writeText(getShoppingListAsText())
    toast({
      title: "Text copied",
      description: "The shopping list text has been copied to your clipboard.",
    })
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/list" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to shopping list
      </Link>

      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Share Your Shopping List</h1>
        <p className="text-muted-foreground mb-6">
          Share your shopping list with family, friends, or save it for later
        </p>

        <Tabs defaultValue="link-qr" className="mb-8">
          <TabsList className="grid grid-cols-4 mb-4">
            <TabsTrigger value="link-qr">
              <LinkIcon className="h-4 w-4 mr-2" />
              Link & QR
            </TabsTrigger>
            <TabsTrigger value="text">
              <FileText className="h-4 w-4 mr-2" />
              Text
            </TabsTrigger>
            <TabsTrigger value="print">
              <Printer className="h-4 w-4 mr-2" />
              Print
            </TabsTrigger>
            <TabsTrigger value="export">
              <FileJson className="h-4 w-4 mr-2" />
              Export
            </TabsTrigger>
          </TabsList>

          <TabsContent value="link-qr">
            <Card>
              <CardHeader>
                <CardTitle>Share via Link or QR Code</CardTitle>
                <CardDescription>Copy the link or scan the QR code to share your shopping list</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex">
                  <Input
                    readOnly
                    value={collaborativeEditing ? collaborativeUrl : shareUrl}
                    className="rounded-r-none"
                  />
                  <Button className="rounded-l-none bg-green-600 hover:bg-green-700" onClick={handleCopyLink}>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="collaborative-mode"
                    checked={collaborativeEditing}
                    onCheckedChange={setCollaborativeEditing}
                  />
                  <Label htmlFor="collaborative-mode" className="flex items-center cursor-pointer">
                    <Users className="h-4 w-4 mr-2 text-green-600" />
                    Enable collaborative editing
                  </Label>
                </div>

                <div className="text-sm text-muted-foreground">
                  {collaborativeEditing
                    ? "Others can add or modify items in this shopping list. Great for planning events together!"
                    : "Others can only view this shopping list but cannot make changes."}
                </div>

                <div className="flex flex-col items-center pt-4">
                  <p className="text-sm font-medium mb-4">Or share via QR code:</p>
                  <QRCodeDisplay value={collaborativeEditing ? collaborativeUrl : shareUrl} />
                  <Button className="mt-4 bg-green-600 hover:bg-green-700">Download QR Code</Button>
                </div>

                <p className="text-sm text-muted-foreground mt-4">
                  This link will be valid for 30 days.{" "}
                  {collaborativeEditing
                    ? "Anyone with this link can view and edit your shopping list."
                    : "Anyone with this link can view your shopping list."}
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="text">
            <Card>
              <CardHeader>
                <CardTitle>Share as Text</CardTitle>
                <CardDescription>Copy the formatted text of your shopping list</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea readOnly className="min-h-[200px] font-mono text-sm" value={getShoppingListAsText()} />
                <Button className="mt-4 w-full bg-green-600 hover:bg-green-700" onClick={handleCopyText}>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy to Clipboard
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="print">
            <Card>
              <CardHeader>
                <CardTitle>Printable Version</CardTitle>
                <CardDescription>Print your shopping list or save as PDF</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border p-6 rounded-lg mb-4">
                  <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold">Shopping List</h2>
                    <p className="text-sm text-muted-foreground">Generated with ComparePrecios</p>
                  </div>

                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2">Item</th>
                        <th className="text-center py-2">Quantity</th>
                        <th className="text-right py-2">Price</th>
                        <th className="text-right py-2">Store</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b">
                        <td className="py-2">Olive Oil Extra Virgin</td>
                        <td className="text-center py-2">1</td>
                        <td className="text-right py-2">€6.49</td>
                        <td className="text-right py-2">Mercadona</td>
                      </tr>
                      <tr className="border-b">
                        <td className="py-2">Fresh Avocados (Pack of 4)</td>
                        <td className="text-center py-2">2</td>
                        <td className="text-right py-2">€6.98</td>
                        <td className="text-right py-2">Lidl</td>
                      </tr>
                      <tr className="border-b">
                        <td className="py-2">Serrano Ham (100g)</td>
                        <td className="text-center py-2">1</td>
                        <td className="text-right py-2">€5.99</td>
                        <td className="text-right py-2">Carrefour</td>
                      </tr>
                    </tbody>
                    <tfoot>
                      <tr className="font-bold">
                        <td className="pt-4">Total</td>
                        <td className="text-center pt-4">4 items</td>
                        <td className="text-right pt-4" colSpan={2}>
                          €19.46
                        </td>
                      </tr>
                    </tfoot>
                  </table>

                  <div className="mt-6 text-sm">
                    <p>Notes:</p>
                    <ul className="list-disc pl-5 mt-2">
                      <li>Best price combination: Mixed (Mercadona, Lidl, Carrefour)</li>
                      <li>Prices may vary. Last updated: {new Date().toLocaleDateString()}</li>
                    </ul>
                  </div>
                </div>

                <Button className="w-full bg-green-600 hover:bg-green-700">
                  <Printer className="h-4 w-4 mr-2" />
                  Print / Save as PDF
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="export">
            <Card>
              <CardHeader>
                <CardTitle>Export Shopping List</CardTitle>
                <CardDescription>Download your shopping list in different formats</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center">
                    <FileJson className="h-6 w-6 mr-3 text-blue-500" />
                    <div>
                      <h3 className="font-medium">JSON Format</h3>
                      <p className="text-sm text-muted-foreground">Export as JSON for programmatic use</p>
                    </div>
                  </div>
                  <Button variant="outline">Download</Button>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center">
                    <FileCsv className="h-6 w-6 mr-3 text-green-500" />
                    <div>
                      <h3 className="font-medium">CSV Format</h3>
                      <p className="text-sm text-muted-foreground">Export as CSV for spreadsheet applications</p>
                    </div>
                  </div>
                  <Button variant="outline">Download</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
