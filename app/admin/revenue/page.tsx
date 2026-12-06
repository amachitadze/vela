import { redirect } from "next/navigation"

// The revenue view now lives in the super admin console.
export default function AdminRevenueRedirect() {
  redirect("/admin?tab=revenue")
}
