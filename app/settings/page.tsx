"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, Save, Trash2, User, CreditCard, Bell, ShieldCheck } from "lucide-react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useToast } from "@/components/ui/use-toast"
import { useAuthStore } from "@/lib/auth-store"
import { useAuthHydrated } from "@/hooks/use-auth-hydrated"
// Import the SubscriptionSettings component
import { SubscriptionSettings } from "@/components/subscription-settings"

const languages = [
  { code: "ka", name: "🇬🇪 ქართული", value: "georgian" },
  { code: "en", name: "🇺🇸 English", value: "english" },
  { code: "es", name: "🇪🇸 Spanish", value: "spanish" },
]

export default function SettingsPage() {
  const [notifications, setNotifications] = useState({
    priceAlerts: true,
    orderUpdates: true,
    promotions: false,
  })
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const { toast } = useToast()

  const { user, isAuthenticated } = useAuthStore()
  const hydrated = useAuthHydrated()
  const router = useRouter()

  // Redirect to login if not authenticated (once auth state is restored)
  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace("/login")
    }
  }, [hydrated, isAuthenticated, router])

  // Don't render anything if not authenticated
  if (!isAuthenticated || !user) {
    return null
  }

  const handleSaveSettings = () => {
    toast({
      title: "Settings saved",
      description: "Your settings have been updated successfully.",
    })
  }

  // Profile details are saved on the account (server)
  const handleSaveAccount = async () => {
    const val = (id: string) => (document.getElementById(id) as HTMLInputElement | null)?.value.trim() ?? ""
    const res = await fetch("/api/me/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: val("name"), phone: val("phone") || null, address: val("address") || null }),
    }).catch(() => null)
    if (!res?.ok) {
      toast({ title: "Not saved", description: "Check your name (at least 2 characters) and try again.", variant: "destructive" })
      return
    }
    const data = await res.json()
    useAuthStore.getState().setFromProfile(data.user)
    toast({ title: "Profile saved", description: "Your details are saved to your account." })
  }

  return (
    <div className="container mx-auto px-4 py-6 sm:py-8">
      <Link href="/" className="mb-6 inline-flex items-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to home
      </Link>

      <div className="max-w-3xl mx-auto">
        <div className="mb-6 flex items-center gap-4 rounded-3xl bg-gradient-to-br from-green-900 to-green-700 p-5 text-white shadow-card sm:p-6">
          <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-2xl font-bold ring-1 ring-white/25">
            {(user.name || user.email || "?").charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold sm:text-3xl">Settings</h1>
            <p className="truncate text-sm text-green-100">{user.name} · {user.email}</p>
          </div>
        </div>

        <Tabs defaultValue="account" className="mb-8">
          {/* Add "Subscription" to TabsList (between "Account" and "Notifications") */}
          <TabsList className="mb-4 flex h-auto w-full max-w-full justify-start overflow-x-auto">
            <TabsTrigger value="account" className="gap-1.5"><User className="h-4 w-4" aria-hidden="true" />Account</TabsTrigger>
            <TabsTrigger value="subscription" className="gap-1.5"><CreditCard className="h-4 w-4" aria-hidden="true" />Subscription</TabsTrigger>
            <TabsTrigger value="notifications" className="gap-1.5"><Bell className="h-4 w-4" aria-hidden="true" />Notifications</TabsTrigger>
            <TabsTrigger value="privacy" className="gap-1.5"><ShieldCheck className="h-4 w-4" aria-hidden="true" />Privacy</TabsTrigger>
          </TabsList>

          <TabsContent value="account">
            <Card>
              <CardHeader>
                <CardTitle>Account Information</CardTitle>
                <CardDescription>Update your account details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" defaultValue={user.name} />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" defaultValue={user.email} readOnly aria-readonly="true" className="bg-muted" />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" defaultValue={user.phone || ""} />
                  </div>
                  <div>
                    <Label htmlFor="language">Language</Label>
                    <select id="language" className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      {languages.map((language) => (
                        <option key={language.code} value={language.value}>
                          {language.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-1 md:col-span-2">
                    <Label htmlFor="address">Address</Label>
                    <Input id="address" defaultValue={user.address || ""} />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col-reverse gap-3 border-t pt-4 sm:flex-row sm:justify-between">
                <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete Account
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete your account and remove your data
                        from our servers.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction className="bg-red-600 hover:bg-red-700">Delete Account</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <Button onClick={handleSaveAccount}>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* Add a new TabsContent for the subscription tab (after "account" TabsContent) */}
          <TabsContent value="subscription">
            <SubscriptionSettings />
          </TabsContent>

          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle>Notification Preferences</CardTitle>
                <CardDescription>Manage how you receive notifications</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4 rounded-2xl bg-green-50/60 p-4 ring-1 ring-green-100">
                    <div>
                      <h3 className="font-medium">Price Drop Alerts</h3>
                      <p className="text-sm text-muted-foreground">
                        Get notified when prices drop for your favorite items
                      </p>
                    </div>
                    <Switch
                      checked={notifications.priceAlerts}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, priceAlerts: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4 rounded-2xl bg-green-50/60 p-4 ring-1 ring-green-100">
                    <div>
                      <h3 className="font-medium">Order Updates</h3>
                      <p className="text-sm text-muted-foreground">Receive updates about your orders</p>
                    </div>
                    <Switch
                      checked={notifications.orderUpdates}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, orderUpdates: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4 rounded-2xl bg-green-50/60 p-4 ring-1 ring-green-100">
                    <div>
                      <h3 className="font-medium">Promotions and Deals</h3>
                      <p className="text-sm text-muted-foreground">Get notified about special offers and promotions</p>
                    </div>
                    <Switch
                      checked={notifications.promotions}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, promotions: checked })}
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t pt-4">
                <Button className="w-full" onClick={handleSaveSettings}>
                  <Save className="mr-2 h-4 w-4" />
                  Save Preferences
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="privacy">
            <Card>
              <CardHeader>
                <CardTitle>Privacy Settings</CardTitle>
                <CardDescription>Manage your privacy preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4 rounded-2xl bg-green-50/60 p-4 ring-1 ring-green-100">
                    <div>
                      <h3 className="font-medium">Search History</h3>
                      <p className="text-sm text-muted-foreground">
                        Save your search history for better recommendations
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="flex items-center justify-between gap-4 rounded-2xl bg-green-50/60 p-4 ring-1 ring-green-100">
                    <div>
                      <h3 className="font-medium">Location Services</h3>
                      <p className="text-sm text-muted-foreground">
                        Allow access to your location for nearby store information
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="flex items-center justify-between gap-4 rounded-2xl bg-green-50/60 p-4 ring-1 ring-green-100">
                    <div>
                      <h3 className="font-medium">Data Analytics</h3>
                      <p className="text-sm text-muted-foreground">
                        Allow anonymous usage data to improve our services
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>

                <div className="border-t pt-4">
                  <Button variant="outline" className="w-full">
                    Download My Data
                  </Button>
                </div>
              </CardContent>
              <CardFooter className="border-t pt-4">
                <Button className="w-full" onClick={handleSaveSettings}>
                  <Save className="mr-2 h-4 w-4" />
                  Save Privacy Settings
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
