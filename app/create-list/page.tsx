import { Suspense } from "react"
import { ShoppingCart } from "lucide-react"
import CreateListForm from "@/components/create-list-form"
import ProtectedRoute from "@/components/protected-route"

export default function CreateListPage() {
  return (
    <ProtectedRoute>
      <div className="container max-w-md mx-auto px-4 py-4">
        <header className="mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ShoppingCart className="h-6 w-6 text-green-600" />
            Create Shopping List
          </h1>
          <p className="text-muted-foreground mt-1">Start building your shopping list by adding the items you need.</p>
        </header>

        <Suspense fallback={<div className="h-96 w-full bg-muted animate-pulse rounded-md"></div>}>
          <CreateListForm />
        </Suspense>
      </div>
    </ProtectedRoute>
  )
}
