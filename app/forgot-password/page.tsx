import type { Metadata } from "next"
import Link from "next/link"
import { KeyRound } from "lucide-react"

import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Reset password - Vela",
  description: "Reset your Vela account password",
  robots: { index: false },
}

export default function ForgotPasswordPage() {
  return (
    <div className="flex flex-col items-center justify-center bg-gradient-to-b from-green-50/70 to-background px-4 py-12 sm:py-16">
      <div className="w-full max-w-md space-y-6 rounded-2xl border bg-white p-6 text-center shadow-card sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-green-700">
          <KeyRound className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">Reset your password</h1>
          <p className="text-muted-foreground">
            Password reset isn&apos;t available in this demo yet. If you can&apos;t sign in, contact us and we&apos;ll
            help.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild>
            <Link href="/login">Back to sign in</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/contact">Contact us</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
