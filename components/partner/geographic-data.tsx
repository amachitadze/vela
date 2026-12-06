"use client"

import { useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function PartnerGeographicData() {
  const [viewType, setViewType] = useState<"map" | "table">("map")
  const [region, setRegion] = useState<string>("all")

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <Tabs value={viewType} onValueChange={(value) => setViewType(value as "map" | "table")}>
          <TabsList>
            <TabsTrigger value="map">Map View</TabsTrigger>
            <TabsTrigger value="table">Table View</TabsTrigger>
          </TabsList>
        </Tabs>

        <Select value={region} onValueChange={setRegion}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select region" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Regions</SelectItem>
            <SelectItem value="north">Northern Spain</SelectItem>
            <SelectItem value="central">Central Spain</SelectItem>
            <SelectItem value="east">Eastern Spain</SelectItem>
            <SelectItem value="south">Southern Spain</SelectItem>
            <SelectItem value="islands">Islands</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {viewType === "map" ? (
        <div className="border rounded-xl p-4 h-[400px] flex items-center justify-center bg-muted/30">
          <div className="text-center">
            <p className="text-muted-foreground mb-2">Interactive map visualization</p>
            <p className="text-sm text-muted-foreground">
              This would display an interactive map of Spain showing customer distribution
            </p>
          </div>
        </div>
      ) : (
        <div className="border rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/50">
                <th className="text-left p-3 font-medium">Region</th>
                <th className="text-right p-3 font-medium">Customers</th>
                <th className="text-right p-3 font-medium">Views</th>
                <th className="text-right p-3 font-medium">List Adds</th>
                <th className="text-right p-3 font-medium">Conversion</th>
              </tr>
            </thead>
            <tbody>
              {[
                { region: "Madrid", customers: 3245, views: 12500, adds: 2800, conversion: 22.4 },
                { region: "Barcelona", customers: 2890, views: 10200, adds: 2350, conversion: 23.0 },
                { region: "Valencia", customers: 1560, views: 6800, adds: 1420, conversion: 20.9 },
                { region: "Seville", customers: 1240, views: 5400, adds: 1050, conversion: 19.4 },
                { region: "Bilbao", customers: 980, views: 4200, adds: 950, conversion: 22.6 },
                { region: "Malaga", customers: 870, views: 3800, adds: 780, conversion: 20.5 },
                { region: "Zaragoza", customers: 650, views: 2900, adds: 580, conversion: 20.0 },
                { region: "Palma", customers: 520, views: 2300, adds: 490, conversion: 21.3 },
                { region: "Las Palmas", customers: 480, views: 2100, adds: 420, conversion: 20.0 },
                { region: "Murcia", customers: 420, views: 1900, adds: 380, conversion: 20.0 },
              ]
                .filter(
                  (item) =>
                    region === "all" ||
                    (region === "north" && ["Bilbao", "Zaragoza"].includes(item.region)) ||
                    (region === "central" && ["Madrid"].includes(item.region)) ||
                    (region === "east" && ["Barcelona", "Valencia"].includes(item.region)) ||
                    (region === "south" && ["Seville", "Malaga", "Murcia"].includes(item.region)) ||
                    (region === "islands" && ["Palma", "Las Palmas"].includes(item.region)),
                )
                .map((item) => (
                  <tr key={item.region} className="border-b hover:bg-muted/20">
                    <td className="p-3 font-medium">{item.region}</td>
                    <td className="p-3 text-right">{item.customers.toLocaleString()}</td>
                    <td className="p-3 text-right">{item.views.toLocaleString()}</td>
                    <td className="p-3 text-right">{item.adds.toLocaleString()}</td>
                    <td className="p-3 text-right">{item.conversion}%</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
