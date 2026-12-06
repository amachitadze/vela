"use client"

import { useCallback, useEffect, useState } from "react"
import { MapPin, Store, Trash2 } from "lucide-react"

import DemoBadge from "@/components/demo-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { post } from "@/lib/promo-store"

export const DAYS = [
  ["mon", "Monday"], ["tue", "Tuesday"], ["wed", "Wednesday"], ["thu", "Thursday"], ["fri", "Friday"], ["sat", "Saturday"], ["sun", "Sunday"],
] as const
export const SOCIALS = [["instagram", "Instagram"], ["facebook", "Facebook"], ["x", "X"], ["youtube", "YouTube"], ["tiktok", "TikTok"]] as const

interface Loc { id: string; name: string; address: string; city: string | null; hoursText: string | null; demo: boolean }

const orNull = (s: string) => (s.trim() ? s.trim() : null)

/** The store's "website" settings: logo, cover, about, contact, opening hours, social links and branches. */
export default function ProfileEditor({ storeId, storeName }: { storeId: string; storeName: string }) {
  const { toast } = useToast()
  const [busy, setBusy] = useState(false)
  const [demo, setDemo] = useState(false)
  const [f, setF] = useState({
    tagline: "", about: "", logoUrl: "", coverUrl: "", phone: "", email: "", website: "", address: "", city: "", features: "",
  })
  const [hours, setHours] = useState<Record<string, string>>({})
  const [social, setSocial] = useState<Record<string, string>>({})
  const [locs, setLocs] = useState<Loc[]>([])
  const [loc, setLoc] = useState({ name: "", address: "", city: "", phone: "", hoursText: "", lat: "", lng: "" })

  const load = useCallback(async () => {
    const d = await fetch(`/api/stores/${storeId}`, { cache: "no-store" }).then((r) => r.json()).catch(() => null)
    if (!d?.ok) return
    const p = d.profile
    setDemo(p.demo)
    setF({
      tagline: p.tagline, about: p.about, logoUrl: p.logoUrl ?? "", coverUrl: p.coverUrl ?? "", phone: p.phone ?? "", email: p.email ?? "",
      website: p.website ?? "", address: p.address ?? "", city: p.city ?? "", features: (p.features as string[]).join(", "),
    })
    setHours(Object.fromEntries(Object.entries(p.hours as Record<string, string | null>).map(([k, v]) => [k, v ?? ""])))
    setSocial(p.social ?? {})
    setLocs(d.locations)
  }, [storeId])

  useEffect(() => {
    void load()
  }, [load])

  const fail = (reason?: string) =>
    toast({
      title: "Not saved",
      description: reason === "signin" ? "Sign in with a store account to save changes." : "Check the fields: links start with https://, hours look like 09:00-21:30.",
      variant: "destructive",
    })

  const save = async () => {
    setBusy(true)
    const r = await post({
      action: "profile.save",
      storeId,
      tagline: f.tagline,
      about: f.about,
      logoUrl: orNull(f.logoUrl),
      coverUrl: orNull(f.coverUrl),
      phone: orNull(f.phone),
      email: orNull(f.email),
      website: orNull(f.website),
      address: orNull(f.address),
      city: orNull(f.city),
      hours: Object.fromEntries(DAYS.map(([k]) => [k, orNull(hours[k] ?? "")])),
      social: Object.fromEntries(Object.entries(social).filter(([, v]) => v.trim()).map(([k, v]) => [k, v.trim()])),
      features: f.features.split(",").map((s) => s.trim()).filter(Boolean),
    })
    setBusy(false)
    if (!r.ok) return fail(r.reason)
    toast({ title: "Store page saved", description: "Shoppers see the changes right away." })
    void load()
  }

  const addLoc = async () => {
    const lat = loc.lat.trim() ? Number(loc.lat) : null
    const lng = loc.lng.trim() ? Number(loc.lng) : null
    if ((lat !== null && Number.isNaN(lat)) || (lng !== null && Number.isNaN(lng))) return fail()
    setBusy(true)
    const r = await post({
      action: "location.create", storeId, name: loc.name, address: loc.address, city: orNull(loc.city), phone: orNull(loc.phone),
      hoursText: orNull(loc.hoursText), lat, lng,
    })
    setBusy(false)
    if (!r.ok) return fail(r.reason)
    setLoc({ name: "", address: "", city: "", phone: "", hoursText: "", lat: "", lng: "" })
    void load()
  }

  const removeLoc = async (id: string) => {
    const r = await post({ action: "location.delete", id })
    if (!r.ok) return fail(r.reason)
    void load()
  }

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }))

  return (
    <div className="mb-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2"><Store className="h-5 w-5 text-green-600" aria-hidden="true" />Store profile</span>
            {demo && <DemoBadge label="Sample details" />}
          </CardTitle>
          <CardDescription>
            This is the website shoppers see for {storeName}: logo, cover, story, contact details, opening hours and links. Replace the sample text with your own.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="p-logo" label="Logo link" value={f.logoUrl} onChange={set("logoUrl")} placeholder="https://" />
            <Field id="p-cover" label="Cover image link" value={f.coverUrl} onChange={set("coverUrl")} placeholder="https://" />
          </div>
          <Field id="p-tagline" label="One-line slogan" value={f.tagline} onChange={set("tagline")} maxLength={140} />
          <div className="grid gap-2">
            <Label htmlFor="p-about">About the store</Label>
            <Textarea id="p-about" rows={5} value={f.about} maxLength={4000} onChange={set("about")} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="p-phone" label="Phone" value={f.phone} onChange={set("phone")} />
            <Field id="p-email" label="Email" value={f.email} onChange={set("email")} />
            <Field id="p-web" label="Website" value={f.website} onChange={set("website")} placeholder="https://" />
            <Field id="p-feat" label="Services (comma separated)" value={f.features} onChange={set("features")} placeholder="Parking, Delivery" />
            <Field id="p-addr" label="Main address" value={f.address} onChange={set("address")} />
            <Field id="p-city" label="City" value={f.city} onChange={set("city")} />
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Opening hours (leave empty when closed)</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {DAYS.map(([k, label]) => (
                <div key={k} className="grid grid-cols-[6rem_1fr] items-center gap-2">
                  <Label htmlFor={`h-${k}`}>{label}</Label>
                  <Input id={`h-${k}`} value={hours[k] ?? ""} placeholder="09:00-21:30" onChange={(e) => setHours((s) => ({ ...s, [k]: e.target.value }))} />
                </div>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Social links</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {SOCIALS.map(([k, label]) => (
                <div key={k} className="grid gap-1">
                  <Label htmlFor={`s-${k}`}>{label}</Label>
                  <Input id={`s-${k}`} value={social[k] ?? ""} placeholder="https://" onChange={(e) => setSocial((s) => ({ ...s, [k]: e.target.value }))} />
                </div>
              ))}
            </div>
          </fieldset>
          <Button onClick={save} disabled={busy} className="w-full">Save store page</Button>
        </CardContent>
      </Card>

      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><MapPin className="h-5 w-5 text-green-600" aria-hidden="true" />Branches</CardTitle>
          <CardDescription>Add each shop so shoppers can find the nearest one. Coordinates are optional and enable “nearest first”.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3">
            <Field id="l-name" label="Name" value={loc.name} onChange={(e) => setLoc((s) => ({ ...s, name: e.target.value }))} />
            <Field id="l-addr" label="Address" value={loc.address} onChange={(e) => setLoc((s) => ({ ...s, address: e.target.value }))} />
            <div className="grid grid-cols-2 gap-3">
              <Field id="l-city" label="City" value={loc.city} onChange={(e) => setLoc((s) => ({ ...s, city: e.target.value }))} />
              <Field id="l-phone" label="Phone" value={loc.phone} onChange={(e) => setLoc((s) => ({ ...s, phone: e.target.value }))} />
            </div>
            <Field id="l-hours" label="Hours (text)" value={loc.hoursText} onChange={(e) => setLoc((s) => ({ ...s, hoursText: e.target.value }))} placeholder="Mon-Sat 09:00-21:30" />
            <div className="grid grid-cols-2 gap-3">
              <Field id="l-lat" label="Latitude" value={loc.lat} onChange={(e) => setLoc((s) => ({ ...s, lat: e.target.value }))} placeholder="40.4203" />
              <Field id="l-lng" label="Longitude" value={loc.lng} onChange={(e) => setLoc((s) => ({ ...s, lng: e.target.value }))} placeholder="-3.7058" />
            </div>
            <Button variant="secondary" onClick={addLoc} disabled={busy || !loc.name.trim() || !loc.address.trim()}>Add branch</Button>
          </div>
          <ul className="space-y-2 border-t pt-4">
            {locs.length === 0 && <li className="text-sm text-muted-foreground">No branches yet.</li>}
            {locs.map((l) => (
              <li key={l.id} className="flex items-start justify-between gap-2 text-sm">
                <span>
                  <span className="font-semibold">{l.name}</span>
                  {l.demo && <span className="ml-2 align-middle"><DemoBadge label="Sample" /></span>}
                  <span className="block text-xs text-muted-foreground">{l.address}{l.city ? `, ${l.city}` : ""}</span>
                </span>
                <Button variant="ghost" size="sm" onClick={() => removeLoc(l.id)} aria-label={`Delete branch ${l.name}`}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}

function Field({
  id, label, value, onChange, placeholder, maxLength,
}: { id: string; label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; placeholder?: string; maxLength?: number }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} value={value} onChange={onChange} placeholder={placeholder} maxLength={maxLength} />
    </div>
  )
}
