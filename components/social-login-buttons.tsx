"use client"

import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/use-toast"
import { useRouter } from "next/navigation"

interface SocialLoginButtonsProps {
  mode: "login" | "register"
  className?: string
}

export function SocialLoginButtons({ mode, className = "" }: SocialLoginButtonsProps) {
  const { toast } = useToast()
  const router = useRouter()

  const handleSocialAuth = (provider: string) => {
    // In a real app, this would redirect to the OAuth provider
    toast({
      title: `${mode === "login" ? "Signing in" : "Signing up"} with ${provider}`,
      description: "This would connect to the actual provider in a production environment.",
    })

    // Simulate successful authentication after a delay
    setTimeout(() => {
      router.push("/")
    }, 1500)
  }

  return (
    <div className={`space-y-3 ${className}`}>
      <Button
        type="button"
        variant="outline"
        className="w-full flex items-center justify-center gap-2"
        onClick={() => handleSocialAuth("Google")}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-red-500"
        >
          <circle cx="12" cy="12" r="10"></circle>
          <path d="M12 8v8"></path>
          <path d="M8 12h8"></path>
        </svg>
        <span>{mode === "login" ? "Sign in" : "Sign up"} with Google</span>
      </Button>

      <Button
        type="button"
        variant="outline"
        className="w-full flex items-center justify-center gap-2"
        onClick={() => handleSocialAuth("Facebook")}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-blue-600"
        >
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
        </svg>
        <span>{mode === "login" ? "Sign in" : "Sign up"} with Facebook</span>
      </Button>

      <Button
        type="button"
        variant="outline"
        className="w-full flex items-center justify-center gap-2"
        onClick={() => handleSocialAuth("iCloud")}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-gray-500"
        >
          <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path>
        </svg>
        <span>{mode === "login" ? "Sign in" : "Sign up"} with iCloud</span>
      </Button>
    </div>
  )
}
