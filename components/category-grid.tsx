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
    color: "bg-stone-100 text-stone-600",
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
    <div className="scrollbar-hide -mx-4 flex snap-x gap-2.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-5 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0">
      {categories.map((category) => (
        <Link
          key={category.name}
          href={category.href}
          className="group flex w-[92px] shrink-0 snap-start flex-col items-center gap-2.5 rounded-2xl sm:w-auto border border-border/60 bg-white px-2 py-4 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-green-200 hover:shadow-card-hover sm:gap-3 sm:py-5"
        >
          <div className={`${category.color} flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 sm:h-14 sm:w-14`}>
            {category.icon}
          </div>
          <span className="text-center text-xs font-semibold sm:text-sm">{category.name}</span>
        </Link>
      ))}
    </div>
  )
}
