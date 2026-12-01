"use client"

import { Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useToast } from "@/components/ui/use-toast"
import { useAppStore } from "@/lib/store"

export default function ClearListButton() {
  const { shoppingList, clearShoppingList } = useAppStore()
  const { toast } = useToast()
  const count = shoppingList.length

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="outline"
          className="text-destructive hover:text-destructive"
          disabled={count === 0}
          aria-label="Clear list"
        >
          <Trash2 className="h-4 w-4" />
          <span className="sr-only sm:not-sr-only">Clear list</span>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Clear your shopping list?</AlertDialogTitle>
          <AlertDialogDescription>
            This removes all {count} {count === 1 ? "item" : "items"} from your current list. Saved lists are not
            affected.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={() => {
              clearShoppingList()
              toast({ title: "List cleared" })
            }}
          >
            Clear list
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
