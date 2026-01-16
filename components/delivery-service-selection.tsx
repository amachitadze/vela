"use client"

import { useState } from "react"
import Image from "next/image"

import { cn } from "@/lib/utils"

const deliveryServices = [
  {
    id: "glovo",
    name: "Glovo",
    logo: "/placeholder.svg?height=60&width=60",
    deliveryTime: "30-45 min",
    deliveryFee: 3.99,
  },
  {
    id: "wolt",
    name: "Wolt",
    logo: "/placeholder.svg?height=60&width=60",
    deliveryTime: "35-50 min",
    deliveryFee: 3.49,
  },
  {
    id: "ubereats",
    name: "Uber Eats",
    logo: "/placeholder.svg?height=60&width=60",
    deliveryTime: "25-40 min",
    deliveryFee: 4.49,
  },
  {
    id: "justeat",
    name: "Just Eat",
    logo: "/placeholder.svg?height=60&width=60",
    deliveryTime: "40-55 min",
    deliveryFee: 2.99,
  },
]

export default function DeliveryServiceSelection() {
  const [selectedService, setSelectedService] = useState<string | null>(null)

  return (
    <div className="grid grid-cols-2 gap-4">
      {deliveryServices.map((service) => (
        <div
          key={service.id}
          className={cn(
            "border rounded-lg p-4 cursor-pointer transition-colors",
            selectedService === service.id ? "border-green-500 bg-green-50" : "hover:border-gray-300",
          )}
          onClick={() => setSelectedService(service.id)}
        >
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 rounded-full overflow-hidden bg-gray-100">
              <Image src={service.logo || "/placeholder.svg"} alt={service.name} fill className="object-cover" />
            </div>
            <div>
              <h4 className="font-medium">{service.name}</h4>
              <div className="flex flex-col text-xs text-muted-foreground">
                <span>{service.deliveryTime}</span>
                <span>€{service.deliveryFee.toFixed(2)} delivery fee</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
