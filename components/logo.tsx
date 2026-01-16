import Link from "next/link"
import { SailboatIcon as Sail } from "lucide-react"
import { cn } from "@/lib/utils"

interface LogoProps {
  variant?: "default" | "light" | "dark" | "colored"
  size?: "sm" | "md" | "lg"
  withText?: boolean
  className?: string
  href?: string
  asLink?: boolean // New prop to control whether to render as a link
}

export function Logo({
  variant = "default",
  size = "md",
  withText = true,
  className,
  href = "/",
  asLink = true, // Default to rendering as a link
}: LogoProps) {
  // Size mapping
  const sizeMap = {
    sm: {
      icon: "h-6 w-6",
      text: "text-lg",
      container: "gap-1.5",
    },
    md: {
      icon: "h-8 w-8",
      text: "text-xl",
      container: "gap-2",
    },
    lg: {
      icon: "h-10 w-10",
      text: "text-2xl",
      container: "gap-2.5",
    },
  }

  // Variant mapping
  const variantMap = {
    default: {
      icon: "text-primary",
      text: "text-foreground",
    },
    light: {
      icon: "text-white",
      text: "text-white",
    },
    dark: {
      icon: "text-primary-dark",
      text: "text-gray-900",
    },
    colored: {
      icon: "text-accent",
      text: "text-primary",
    },
  }

  const LogoContent = (
    <div className={cn("flex items-center", sizeMap[size].container, className)}>
      <Sail className={cn(sizeMap[size].icon, variantMap[variant].icon)} aria-hidden="true" />
      {withText && (
        <span className={cn("font-bold tracking-tight", sizeMap[size].text, variantMap[variant].text)}>VELA</span>
      )}
    </div>
  )

  // Only wrap in Link if asLink is true
  if (href && asLink) {
    return (
      <Link
        href={href}
        className="flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
      >
        {LogoContent}
      </Link>
    )
  }

  return LogoContent
}

export default function LogoDefault(props: LogoProps) {
  return <Logo {...props} />
}
