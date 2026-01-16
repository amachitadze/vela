import { Search, ShoppingCart, Share2, Truck } from "lucide-react"

export default function HowItWorks() {
  return (
    <section className="py-8 bg-green-50 rounded-lg">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl font-semibold text-center mb-8">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="flex flex-col items-center text-center">
            <div className="bg-white p-4 rounded-full mb-4">
              <Search className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-lg font-medium mb-2">Search Products</h3>
            <p className="text-muted-foreground text-sm">Find products across major Spanish supermarkets</p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="bg-white p-4 rounded-full mb-4">
              <ShoppingCart className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-lg font-medium mb-2">Compare Prices</h3>
            <p className="text-muted-foreground text-sm">See which supermarket offers the best deals</p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="bg-white p-4 rounded-full mb-4">
              <Share2 className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-lg font-medium mb-2">Create & Share Lists</h3>
            <p className="text-muted-foreground text-sm">Build shopping lists and share them with family and friends</p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="bg-white p-4 rounded-full mb-4">
              <Truck className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-lg font-medium mb-2">Order Delivery</h3>
            <p className="text-muted-foreground text-sm">
              Forward your list to delivery services and get groceries delivered
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
