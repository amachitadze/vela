import { Search, ShoppingCart, Share2, Truck } from "lucide-react"

export default function HowItWorks() {
  return (
    <section className="rounded-3xl border border-green-100 bg-green-50/70 py-10">
      <div className="px-4 sm:px-8">
        <h2 className="text-2xl font-semibold text-center mb-8">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 rounded-2xl bg-white p-4 shadow-card ring-1 ring-green-100">
              <Search className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">Search Products</h3>
            <p className="text-muted-foreground text-sm">Find products across major Spanish supermarkets</p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 rounded-2xl bg-white p-4 shadow-card ring-1 ring-green-100">
              <ShoppingCart className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">Compare Prices</h3>
            <p className="text-muted-foreground text-sm">See which supermarket offers the best deals</p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 rounded-2xl bg-white p-4 shadow-card ring-1 ring-green-100">
              <Share2 className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">Create & Share Lists</h3>
            <p className="text-muted-foreground text-sm">Build shopping lists and share them with family and friends</p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 rounded-2xl bg-white p-4 shadow-card ring-1 ring-green-100">
              <Truck className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">Order Delivery</h3>
            <p className="text-muted-foreground text-sm">
              Forward your list to delivery services and get groceries delivered
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
