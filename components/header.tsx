"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Menu,
  Search,
  ShoppingCart,
  User,
  ChevronDown,
  LogOut,
  Settings,
  Heart,
  BarChart,
  Store,
  HelpCircle,
  CreditCard,
  Utensils,
  Home,
  List,
  BookOpen,
  FileText,
  ShoppingBag,
  CreditCardIcon as CardIcon,
  PenTool,
  X,
  ShoppingBasket,
  Smartphone,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { useAppStore } from "@/lib/store"
import UserMenu from "@/components/user-menu"
import { useAuthStore } from "@/lib/auth-store"
import { useMediaQuery } from "@/hooks/use-media-query"
import Logo from "@/components/logo"
import AppStoreButtons from "@/components/app-store-buttons"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export default function Header() {
  const pathname = usePathname()
  const router = useRouter()
  const { shoppingList } = useAppStore()
  const { isAuthenticated, user, logout } = useAuthStore()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const isMobile = useMediaQuery("(max-width: 768px)")

  // State for mobile menu accordions
  const [openSections, setOpenSections] = useState({
    shop: false,
    lists: false,
    recipes: false,
    more: false,
  })

  // Toggle section open/closed
  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }))
  }

  // Handle navigation
  const handleNavigation = (href: string) => {
    setIsMenuOpen(false)
    router.push(href)
  }

  // Handle scroll effect for header
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Prevent hydration mismatch
  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Handle logo click
  const handleLogoClick = (e: React.MouseEvent) => {
    if (isMobile) {
      e.preventDefault()
      router.push("/")
      setIsMenuOpen(false)
    }
  }

  // Handle hamburger menu click
  const handleMenuClick = () => {
    console.log("Hamburger clicked")
    setIsMenuOpen(true)
  }

  if (!isMounted) {
    return null
  }

  const totalItems = shoppingList.reduce((total, item) => total + item.quantity, 0)

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b transition-[background-color,box-shadow,border-color] duration-200 ${
        isScrolled
          ? "border-border/70 bg-white/80 shadow-[0_8px_24px_-16px_rgb(16_24_40/0.25)] backdrop-blur-xl supports-[backdrop-filter]:bg-white/70"
          : "border-transparent bg-background/80 backdrop-blur-xl"
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            {/* Mobile Menu */}
            <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden relative z-50"
                onClick={handleMenuClick}
                aria-label="Open menu"
              >
                <Menu className="h-6 w-6" />
              </Button>
              <SheetContent
                side="left"
                className="w-[88%] max-w-sm overflow-y-auto rounded-r-3xl border-r-0 p-0 pb-20 shadow-card-hover z-50"
                overlayClassName="bg-black/60 z-40"
                onInteractOutside={() => setIsMenuOpen(false)}
              >
                <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white/90 p-4 backdrop-blur">
                  <div onClick={() => handleNavigation("/")}>
                    <Logo size="md" variant="default" withText asLink={false} />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsMenuOpen(false)}
                    className="rounded-full"
                    aria-label="Close menu"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>

                <nav className="flex flex-col p-4">
                  {/* Home Link */}
                  <button
                    onClick={() => handleNavigation("/")}
                    className={`flex items-center gap-2 px-3 py-3 rounded-xl mb-1 text-left font-medium ${
                      pathname === "/" ? "bg-green-50 text-green-700" : "hover:bg-muted"
                    }`}
                  >
                    <Home className="h-5 w-5" />
                    <span className="font-medium">Home</span>
                  </button>

                  {/* Shop Section */}
                  <div className="w-full mb-1">
                    <button
                      onClick={() => toggleSection("shop")}
                      className={`flex items-center justify-between w-full px-3 py-3 rounded-xl hover:bg-muted ${
                        openSections.shop ? "bg-green-50/70" : ""
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <ShoppingBasket className="h-5 w-5" />
                        <span className="font-medium">Shop</span>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                          openSections.shop ? "transform rotate-180" : ""
                        }`}
                      />
                    </button>
                    {openSections.shop && (
                      <div className="pl-10 pr-2 py-1 animate-in fade-in-50 slide-in-from-top-5 duration-200">
                        <div className="flex flex-col space-y-1 border-l-2 border-green-100 pl-2">
                          <button
                            onClick={() => handleNavigation("/search")}
                            className={`py-2.5 px-3 rounded-xl text-left ${
                              pathname === "/search" ? "bg-green-50 font-semibold text-green-700" : "hover:bg-muted"
                            }`}
                          >
                            Search Products
                          </button>
                          <button
                            onClick={() => handleNavigation("/categories")}
                            className={`py-2.5 px-3 rounded-xl text-left ${
                              pathname === "/categories" ? "bg-green-50 font-semibold text-green-700" : "hover:bg-muted"
                            }`}
                          >
                            Categories
                          </button>
                          <button
                            onClick={() => handleNavigation("/deals")}
                            className={`py-2.5 px-3 rounded-xl text-left ${
                              pathname === "/deals" ? "bg-green-50 font-semibold text-green-700" : "hover:bg-muted"
                            }`}
                          >
                            Deals & Offers
                          </button>
                          <button
                            onClick={() => handleNavigation("/deals/all")}
                            className={`py-2.5 px-3 rounded-xl text-left ${
                              pathname === "/deals/all" ? "bg-green-50 font-semibold text-green-700" : "hover:bg-muted"
                            }`}
                          >
                            All Deals
                          </button>
                          <div className="border-t border-muted my-1"></div>
                          <button
                            onClick={() => handleNavigation("/markets")}
                            className={`py-2.5 px-3 rounded-xl text-left ${
                              pathname === "/markets" ? "bg-green-50 font-semibold text-green-700" : "hover:bg-muted"
                            }`}
                          >
                            Supermarkets
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Lists Section */}
                  <div className="w-full mb-1">
                    <button
                      onClick={() => toggleSection("lists")}
                      className={`flex items-center justify-between w-full px-3 py-3 rounded-xl hover:bg-muted ${
                        openSections.lists ? "bg-green-50/70" : ""
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <List className="h-5 w-5" />
                        <span className="font-medium">Lists</span>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                          openSections.lists ? "transform rotate-180" : ""
                        }`}
                      />
                    </button>
                    {openSections.lists && (
                      <div className="pl-10 pr-2 py-1 animate-in fade-in-50 slide-in-from-top-5 duration-200">
                        <div className="flex flex-col space-y-1 border-l-2 border-green-100 pl-2">
                          <button
                            onClick={() => handleNavigation("/list")}
                            className={`py-2.5 px-3 rounded-xl text-left ${
                              pathname === "/list" ? "bg-green-50 font-semibold text-green-700" : "hover:bg-muted"
                            }`}
                          >
                            Current List
                          </button>
                          <button
                            onClick={() => handleNavigation("/create-list")}
                            className={`py-2.5 px-3 rounded-xl text-left ${
                              pathname === "/create-list" ? "bg-green-50 font-semibold text-green-700" : "hover:bg-muted"
                            }`}
                          >
                            Create New List
                          </button>
                          <button
                            onClick={() => handleNavigation("/saved-lists")}
                            className={`py-2.5 px-3 rounded-xl text-left ${
                              pathname === "/saved-lists" ? "bg-green-50 font-semibold text-green-700" : "hover:bg-muted"
                            }`}
                          >
                            Saved Lists
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Recipes Section */}
                  <div className="w-full mb-1">
                    <button
                      onClick={() => toggleSection("recipes")}
                      className={`flex items-center justify-between w-full px-3 py-3 rounded-xl hover:bg-muted ${
                        openSections.recipes ? "bg-green-50/70" : ""
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Utensils className="h-5 w-5" />
                        <span className="font-medium">Recipes</span>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                          openSections.recipes ? "transform rotate-180" : ""
                        }`}
                      />
                    </button>
                    {openSections.recipes && (
                      <div className="pl-10 pr-2 py-1 animate-in fade-in-50 slide-in-from-top-5 duration-200">
                        <div className="flex flex-col space-y-1 border-l-2 border-green-100 pl-2">
                          <button
                            onClick={() => handleNavigation("/blog")}
                            className={`py-2.5 px-3 rounded-xl text-left ${
                              pathname === "/blog" && !pathname.includes("myfridge") ? "bg-green-50 font-semibold text-green-700" : "hover:bg-muted"
                            }`}
                          >
                            Recipe Blog
                          </button>
                          <button
                            onClick={() => handleNavigation("/blog?myfridge=true")}
                            className={`py-2.5 px-3 rounded-xl text-left ${
                              pathname.includes("myfridge") ? "bg-green-50 font-semibold text-green-700" : "hover:bg-muted"
                            }`}
                          >
                            My Fridge Recipes
                          </button>
                          <button
                            onClick={() => handleNavigation("/saved-recipes")}
                            className={`py-2.5 px-3 rounded-xl text-left ${
                              pathname === "/saved-recipes" ? "bg-green-50 font-semibold text-green-700" : "hover:bg-muted"
                            }`}
                          >
                            Saved Recipes
                          </button>
                          <div className="border-t border-muted my-1"></div>
                          <button
                            onClick={() => handleNavigation("/blog/new")}
                            className={`py-2.5 px-3 rounded-xl text-left ${
                              pathname === "/blog/new" ? "bg-green-50 font-semibold text-green-700" : "hover:bg-muted"
                            }`}
                          >
                            Create Recipe
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* More Section */}
                  <div className="w-full mb-1">
                    <button
                      onClick={() => toggleSection("more")}
                      className={`flex items-center justify-between w-full px-3 py-3 rounded-xl hover:bg-muted ${
                        openSections.more ? "bg-green-50/70" : ""
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <CreditCard className="h-5 w-5" />
                        <span className="font-medium">More</span>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                          openSections.more ? "transform rotate-180" : ""
                        }`}
                      />
                    </button>
                    {openSections.more && (
                      <div className="pl-10 pr-2 py-1 animate-in fade-in-50 slide-in-from-top-5 duration-200">
                        <div className="flex flex-col space-y-1 border-l-2 border-green-100 pl-2">
                          <button
                            onClick={() => handleNavigation("/pricing")}
                            className={`py-2.5 px-3 rounded-xl text-left ${
                              pathname === "/pricing" ? "bg-green-50 font-semibold text-green-700" : "hover:bg-muted"
                            }`}
                          >
                            Pricing Plans
                          </button>
                          <button
                            onClick={() => handleNavigation("/partner-program")}
                            className={`py-2.5 px-3 rounded-xl text-left ${
                              pathname === "/partner-program" ? "bg-green-50 font-semibold text-green-700" : "hover:bg-muted"
                            }`}
                          >
                            Partner Program
                          </button>
                          <div className="border-t border-muted my-1"></div>
                          <button
                            onClick={() => handleNavigation("/about")}
                            className={`py-2.5 px-3 rounded-xl text-left ${
                              pathname === "/about" ? "bg-green-50 font-semibold text-green-700" : "hover:bg-muted"
                            }`}
                          >
                            About VELA
                          </button>
                          <button
                            onClick={() => handleNavigation("/contact")}
                            className={`py-2.5 px-3 rounded-xl text-left ${
                              pathname === "/contact" ? "bg-green-50 font-semibold text-green-700" : "hover:bg-muted"
                            }`}
                          >
                            Contact Us
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Login button for non-authenticated users */}
                  {!isAuthenticated && (
                    <div className="border-t border-muted my-3 pt-3">
                      <button
                        onClick={() => handleNavigation("/login")}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-green-600 px-3 py-3 font-semibold text-white shadow-primary-glow transition-colors hover:bg-green-700"
                      >
                        <User className="h-5 w-5" />
                        <span>Login</span>
                      </button>
                    </div>
                  )}

                  {/* Download Our App Section - Mobile Only */}
                  <div className="mx-3 mt-6 mb-10 rounded-2xl bg-green-50 pt-2 ring-1 ring-green-100">
                    <div className="px-3 py-2">
                      <div className="flex items-center gap-2 mb-3">
                        <Smartphone className="h-5 w-5 text-primary" />
                        <h3 className="font-medium text-lg">Download Our App</h3>
                      </div>
                      <p className="text-sm text-muted-foreground mb-4">
                        Get the best shopping experience with our mobile app
                      </p>
                      <AppStoreButtons />
                    </div>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>

            {/* Logo with special handling for mobile */}
            <div className="ml-4 md:ml-0">
              <Link
                href="/"
                onClick={handleLogoClick}
                aria-label="VELA home"
                className="flex h-10 items-center rounded-md"
              >
                <Logo size="md" variant="default" withText asLink={false} />
              </Link>
            </div>

            <nav className="hidden md:flex ml-8 gap-1">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex h-10 items-center gap-1 px-4 font-medium text-foreground/80 hover:text-foreground data-[state=open]:bg-muted data-[state=open]:text-foreground">
                    Shop
                    <ChevronDown className="h-4 w-4 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" sideOffset={8} className="w-[240px] rounded-2xl p-2 shadow-card-hover [&_[role=menuitem]]:rounded-lg [&_[role=menuitem]]:px-3 [&_[role=menuitem]]:py-2">
                  <DropdownMenuItem asChild>
                    <Link href="/search">Search Products</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/categories">Categories</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/deals">Deals & Offers</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/deals/all">All Deals</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/markets">Supermarkets</Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex h-10 items-center gap-1 px-4 font-medium text-foreground/80 hover:text-foreground data-[state=open]:bg-muted data-[state=open]:text-foreground">
                    Lists
                    <ChevronDown className="h-4 w-4 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" sideOffset={8} className="w-[240px] rounded-2xl p-2 shadow-card-hover [&_[role=menuitem]]:rounded-lg [&_[role=menuitem]]:px-3 [&_[role=menuitem]]:py-2">
                  <DropdownMenuItem asChild>
                    <Link href="/list">Current List</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/create-list">Create New List</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/saved-lists">Saved Lists</Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex h-10 items-center gap-1 px-4 font-medium text-foreground/80 hover:text-foreground data-[state=open]:bg-muted data-[state=open]:text-foreground">
                    Recipes
                    <ChevronDown className="h-4 w-4 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" sideOffset={8} className="w-[240px] rounded-2xl p-2 shadow-card-hover [&_[role=menuitem]]:rounded-lg [&_[role=menuitem]]:px-3 [&_[role=menuitem]]:py-2">
                  <DropdownMenuItem asChild>
                    <Link href="/blog">Recipe Blog</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/blog?myfridge=true">My Fridge Recipes</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/saved-recipes">Saved Recipes</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/blog/new">Create Recipe</Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex h-10 items-center gap-1 px-4 font-medium text-foreground/80 hover:text-foreground data-[state=open]:bg-muted data-[state=open]:text-foreground">
                    More
                    <ChevronDown className="h-4 w-4 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" sideOffset={8} className="w-[240px] rounded-2xl p-2 shadow-card-hover [&_[role=menuitem]]:rounded-lg [&_[role=menuitem]]:px-3 [&_[role=menuitem]]:py-2">
                  <DropdownMenuItem asChild>
                    <Link href="/pricing">Pricing Plans</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/partner-program">Partner Program</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/about">About VELA</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/contact">Contact Us</Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </nav>
          </div>

          <div className="flex items-center gap-1">
            {pathname !== "/" && (
              <Link href="/search">
                <Button variant="ghost" size="icon" className="hidden sm:flex">
                  <Search className="h-5 w-5" />
                  <span className="sr-only">Search</span>
                </Button>
              </Link>
            )}

            <Link href="/list">
              <Button variant="ghost" size="icon" className="relative rounded-full">
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <Badge
                    className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-primary p-0 px-1 text-[10px] font-semibold text-white"
                    aria-label={`${totalItems} items in cart`}
                  >
                    {totalItems > 9 ? "9+" : totalItems}
                  </Badge>
                )}
                <span className="sr-only">Shopping list</span>
              </Button>
            </Link>

            {isAuthenticated && user ? (
              <UserMenu />
            ) : (
              <Button asChild size="sm" className="ml-1 px-5">
                <Link href="/login">Login</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
