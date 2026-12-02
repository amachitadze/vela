import { Search, ShoppingCart, Share2, Truck } from "lucide-react"

const STEPS = [
  { icon: Search, title: "Search Products", text: "Find products across major Spanish supermarkets" },
  { icon: ShoppingCart, title: "Compare Prices", text: "See which supermarket offers the best deals" },
  { icon: Share2, title: "Create & Share Lists", text: "Build shopping lists and share them with family and friends" },
  { icon: Truck, title: "Order Delivery", text: "Forward your list to delivery services and get groceries delivered" },
]

export default function HowItWorks() {
  return (
    <div className="rounded-[2rem] bg-gradient-to-b from-green-50 to-green-50/30 px-4 py-10 ring-1 ring-green-100 sm:px-8 sm:py-14">
      <div className="mx-auto mb-8 max-w-xl text-center sm:mb-10">
        <span className="mb-3 inline-block rounded-full bg-white px-3 py-1 text-xs font-semibold text-green-700 ring-1 ring-green-200">
          Simple as 1-2-3-4
        </span>
        <h2 className="text-2xl font-bold sm:text-3xl">How It Works</h2>
      </div>
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <li
            key={title}
            className="group relative rounded-2xl bg-white p-5 shadow-card ring-1 ring-border/60 transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover"
          >
            <span className="absolute right-5 top-5 text-3xl font-bold tabular-nums text-green-100 transition-colors group-hover:text-green-200">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-green-600 text-white shadow-primary-glow">
              <Icon className="h-6 w-6" />
            </div>
            <h3 className="mb-1.5 text-base font-semibold">{title}</h3>
            <p className="text-sm text-muted-foreground">{text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
