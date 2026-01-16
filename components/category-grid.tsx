import Link from "next/link"
import { Apple, Beef, CroissantIcon as Bread, Carrot, Coffee, Egg, Fish, Milk, ShoppingBag, Wine } from "lucide-react"

const categories = [
  {
    name: "Fruits",
    icon: <Apple className="h-6 w-6" />,
    href: "/search?category=fruits",
    color: "bg-red-100 text-red-600",
  },
  {
    name: "Vegetables",
    icon: <Carrot className="h-6 w-6" />,
    href: "/search?category=vegetables",
    color: "bg-orange-100 text-orange-600",
  },
  {
    name: "Meat",
    icon: <Beef className="h-6 w-6" />,
    href: "/search?category=meat",
    color: "bg-rose-100 text-rose-600",
  },
  {
    name: "Fish",
    icon: <Fish className="h-6 w-6" />,
    href: "/search?category=fish",
    color: "bg-blue-100 text-blue-600",
  },
  {
    name: "Dairy",
    icon: <Milk className="h-6 w-6" />,
    href: "/search?category=dairy",
    color: "bg-slate-100 text-slate-600",
  },
  {
    name: "Bakery",
    icon: <Bread className="h-6 w-6" />,
    href: "/search?category=bakery",
    color: "bg-amber-100 text-amber-600",
  },
  {
    name: "Drinks",
    icon: <Coffee className="h-6 w-6" />,
    href: "/search?category=drinks",
    color: "bg-brown-100 text-brown-600",
  },
  {
    name: "Eggs",
    icon: <Egg className="h-6 w-6" />,
    href: "/search?category=eggs",
    color: "bg-yellow-100 text-yellow-600",
  },
  {
    name: "Wine",
    icon: <Wine className="h-6 w-6" />,
    href: "/search?category=wine",
    color: "bg-purple-100 text-purple-600",
  },
  {
    name: "All Categories",
    icon: <ShoppingBag className="h-6 w-6" />,
    href: "/categories",
    color: "bg-green-100 text-green-600",
  },
]

export default function CategoryGrid() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
      {categories.map((category) => (
        <Link
          key={category.name}
          href={category.href}
          className="flex flex-col items-center p-4 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div className={`${category.color} p-3 rounded-full mb-3`}>{category.icon}</div>
          <span className="text-sm font-medium">{category.name}</span>
        </Link>
      ))}
    </div>
  )
}
