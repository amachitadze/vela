import { Skeleton } from "@/components/ui/skeleton"
import { BookOpen } from "lucide-react"

export default function SavedRecipesLoading() {
  return (
    <div className="container mx-auto px-4 py-6 sm:py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl flex items-center gap-2">
            <BookOpen className="h-8 w-8" />
            Saved Recipes
          </h1>
          <p className="text-muted-foreground">Your collection of saved recipes</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
          <Skeleton className="h-10 w-full sm:w-[250px]" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-[130px]" />
            <Skeleton className="h-10 w-[100px]" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array(6)
          .fill(0)
          .map((_, i) => (
            <div key={i} className="overflow-hidden flex flex-col h-full border rounded-lg">
              <Skeleton className="aspect-video w-full" />
              <div className="p-6 space-y-4">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <div className="flex gap-4">
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-16" />
                </div>
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-16 rounded-full" />
                  <Skeleton className="h-6 w-16 rounded-full" />
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
                <Skeleton className="h-10 w-full mt-4" />
              </div>
            </div>
          ))}
      </div>
    </div>
  )
}
