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
          ? "border-border/70 bg-white/85 shadow-sm backdrop-blur-md supports-[backdrop-filter]:bg-white/75"
          : "border-transparent bg-white"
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
                className="w-[85%] p-0 border-r shadow-lg z-50 overflow-y-auto pb-20"
                overlayClassName="bg-black/60 z-40"
                onInteractOutside={() => setIsMenuOpen(false)}
              >
                <div className="flex justify-between items-center p-4 border-b sticky top-0 bg-white z-10">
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
                    className={`flex items-center gap-2 px-3 py-3 rounded-md mb-1 text-left ${
                      pathname === "/" ? "bg-primary/10 text-primary" : "hover:bg-muted"
                    }`}
                  >
                    <Home className="h-5 w-5" />
                    <span className="font-medium">Home</span>
                  </button>

                  {/* Shop Section */}
                  <div className="w-full mb-1">
                    <button
                      onClick={() => toggleSection("shop")}
                      className={`flex items-center justify-between w-full px-3 py-3 rounded-md hover:bg-muted ${
                        openSections.shop ? "bg-muted/80" : ""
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
                        <div className="flex flex-col space-y-1 border-l-2 border-muted pl-2">
                          <button
                            onClick={() => handleNavigation("/search")}
                            className={`py-2 px-3 rounded-md text-left ${
                              pathname === "/search" ? "text-primary" : "hover:bg-muted"
                            }`}
                          >
                            Search Products
                          </button>
                          <button
                            onClick={() => handleNavigation("/categories")}
                            className={`py-2 px-3 rounded-md text-left ${
                              pathname === "/categories" ? "text-primary" : "hover:bg-muted"
                            }`}
                          >
                            Categories
                          </button>
                          <button
                            onClick={() => handleNavigation("/deals")}
                            className={`py-2 px-3 rounded-md text-left ${
                              pathname === "/deals" ? "text-primary" : "hover:bg-muted"
                            }`}
                          >
                            Deals & Offers
                          </button>
                          <button
                            onClick={() => handleNavigation("/deals/all")}
                            className={`py-2 px-3 rounded-md text-left ${
                              pathname === "/deals/all" ? "text-primary" : "hover:bg-muted"
                            }`}
                          >
                            All Deals
                          </button>
                          <div className="border-t border-muted my-1"></div>
                          <button
                            onClick={() => handleNavigation("/markets")}
                            className={`py-2 px-3 rounded-md text-left ${
                              pathname === "/markets" ? "text-primary" : "hover:bg-muted"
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
                      className={`flex items-center justify-between w-full px-3 py-3 rounded-md hover:bg-muted ${
                        openSections.lists ? "bg-muted/80" : ""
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
                        <div className="flex flex-col space-y-1 border-l-2 border-muted pl-2">
                          <button
                            onClick={() => handleNavigation("/list")}
                            className={`py-2 px-3 rounded-md text-left ${
                              pathname === "/list" ? "text-primary" : "hover:bg-muted"
                            }`}
                          >
                            Current List
                          </button>
                          <button
                            onClick={() => handleNavigation("/create-list")}
                            className={`py-2 px-3 rounded-md text-left ${
                              pathname === "/create-list" ? "text-primary" : "hover:bg-muted"
                            }`}
                          >
                            Create New List
                          </button>
                          <button
                            onClick={() => handleNavigation("/saved-lists")}
                            className={`py-2 px-3 rounded-md text-left ${
                              pathname === "/saved-lists" ? "text-primary" : "hover:bg-muted"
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
                      className={`flex items-center justify-between w-full px-3 py-3 rounded-md hover:bg-muted ${
                        openSections.recipes ? "bg-muted/80" : ""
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
                        <div className="flex flex-col space-y-1 border-l-2 border-muted pl-2">
                          <button
                            onClick={() => handleNavigation("/blog")}
                            className={`py-2 px-3 rounded-md text-left ${
                              pathname === "/blog" && !pathname.includes("myfridge") ? "text-primary" : "hover:bg-muted"
                            }`}
                          >
                            Recipe Blog
                          </button>
                          <button
                            onClick={() => handleNavigation("/blog?myfridge=true")}
                            className={`py-2 px-3 rounded-md text-left ${
                              pathname.includes("myfridge") ? "text-primary" : "hover:bg-muted"
                            }`}
                          >
                            My Fridge Recipes
                          </button>
                          <button
                            onClick={() => handleNavigation("/saved-recipes")}
                            className={`py-2 px-3 rounded-md text-left ${
                              pathname === "/saved-recipes" ? "text-primary" : "hover:bg-muted"
                            }`}
                          >
                            Saved Recipes
                          </button>
                          <div className="border-t border-muted my-1"></div>
                          <button
                            onClick={() => handleNavigation("/blog/new")}
                            className={`py-2 px-3 rounded-md text-left ${
                              pathname === "/blog/new" ? "text-primary" : "hover:bg-muted"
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
                      className={`flex items-center justify-between w-full px-3 py-3 rounded-md hover:bg-muted ${
                        openSections.more ? "bg-muted/80" : ""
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
                        <div className="flex flex-col space-y-1 border-l-2 border-muted pl-2">
                          <button
                            onClick={() => handleNavigation("/pricing")}
                            className={`py-2 px-3 rounded-md text-left ${
                              pathname === "/pricing" ? "text-primary" : "hover:bg-muted"
                            }`}
                          >
                            Pricing Plans
                          </button>
                          <button
                            onClick={() => handleNavigation("/partner-program")}
                            className={`py-2 px-3 rounded-md text-left ${
                              pathname === "/partner-program" ? "text-primary" : "hover:bg-muted"
                            }`}
                          >
                            Partner Program
                          </button>
                          <div className="border-t border-muted my-1"></div>
                          <button
                            onClick={() => handleNavigation("/about")}
                            className={`py-2 px-3 rounded-md text-left ${
                              pathname === "/about" ? "text-primary" : "hover:bg-muted"
                            }`}
                          >
                            About VELA
                          </button>
                          <button
                            onClick={() => handleNavigation("/contact")}
                            className={`py-2 px-3 rounded-md text-left ${
                              pathname === "/contact" ? "text-primary" : "hover:bg-muted"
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
                        className="flex items-center justify-center gap-2 px-3 py-3 rounded-md bg-primary text-white hover:bg-primary/90 w-full"
                      >
                        <User className="h-5 w-5" />
                        <span>Login</span>
                      </button>
                    </div>
                  )}

                  {/* Download Our App Section - Mobile Only */}
                  <div className="border-t border-muted mt-6 pt-4 mb-10">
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
                  <Button variant="ghost" className="flex items-center gap-1 h-10">
                    Shop
                    <ChevronDown className="h-4 w-4 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-[220px]">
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
                  <Button variant="ghost" className="flex items-center gap-1 h-10">
                    Lists
                    <ChevronDown className="h-4 w-4 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-[220px]">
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
                  <Button variant="ghost" className="flex items-center gap-1 h-10">
                    Recipes
                    <ChevronDown className="h-4 w-4 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-[220px]">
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
                  <Button variant="ghost" className="flex items-center gap-1 h-10">
                    More
                    <ChevronDown className="h-4 w-4 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-[220px]">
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
              <Button variant="ghost" size="icon" className="relative">
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <Badge
                    className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-primary text-white"
                    aria-label={`${totalItems} items in cart`}
                  >
                    {totalItems > 9 ? "9+" : totalItems}
                  </Badge>
                )}
                <span className="sr-only">Shopping list</span>
              </Button>
            </Link>

            {isAuthenticated && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative">
                    <User className="h-5 w-5" />
                    <span className="sr-only">User menu</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[220px]">
                  <DropdownMenuLabel>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage
                          src={`https://api.dicebear.com/7.x/initials/svg?seed=${user?.name || user?.email}`}
                          alt={user?.name || "User"}
                        />
                        <AvatarFallback>{user?.name?.charAt(0) || user?.email?.charAt(0) || "U"}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span>My Account</span>
                        <span className="text-xs font-normal text-muted-foreground">{user?.email}</span>
                      </div>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />

                  <DropdownMenuGroup>
                    <DropdownMenuItem asChild>
                      <Link href="/create-list" className="cursor-pointer">
                        <List className="mr-2 h-4 w-4" />
                        <span>Create a List</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/saved-lists" className="cursor-pointer">
                        <FileText className="mr-2 h-4 w-4" />
                        <span>My Lists</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/favorites" className="cursor-pointer">
                        <Heart className="mr-2 h-4 w-4" />
                        <span>Favorites</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/saved-recipes" className="cursor-pointer">
                        <BookOpen className="mr-2 h-4 w-4" />
                        <span>Saved Recipes</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/loyalty-cards" className="cursor-pointer">
                        <CardIcon className="mr-2 h-4 w-4" />
                        <span>Loyalty Cards</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/orders" className="cursor-pointer">
                        <ShoppingBag className="mr-2 h-4 w-4" />
                        <span>My Orders</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/statistics" className="cursor-pointer">
                        <BarChart className="mr-2 h-4 w-4" />
                        <span>My Savings</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/profile/contributions" className="cursor-pointer">
                        <PenTool className="mr-2 h-4 w-4" />
                        <span>My Contributions</span>
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>

                  <DropdownMenuSeparator />

                  {(user?.email?.toLowerCase() === "partner@veli.ge" || user?.role === "partner" || user?.role === "admin") && (
                    <DropdownMenuGroup>
                      <DropdownMenuLabel className="text-xs font-semibold text-muted-foreground">
                        Content Management
                      </DropdownMenuLabel>
                      <DropdownMenuItem asChild>
                        <Link href="/blog/new" className="cursor-pointer">
                          <Utensils className="mr-2 h-4 w-4" />
                          <span>Add New Recipe</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/admin/marketplace" className="cursor-pointer">
                          <Store className="mr-2 h-4 w-4" />
                          <span>Manage Marketplace</span>
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  )}

                  <DropdownMenuSeparator />

                  <DropdownMenuItem asChild>
                    <Link href="/settings" className="cursor-pointer">
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Settings</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/contact" className="cursor-pointer">
                      <HelpCircle className="mr-2 h-4 w-4" />
                      <span>Help</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Logout</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button asChild variant="ghost" className="font-medium">
                <Link href="/login">Login</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
