import { NextResponse } from "next/server"

// Mock database of products
const products = [
  {
    id: "1",
    name: "Olive Oil Extra Virgin",
    description:
      "Premium Spanish extra virgin olive oil, cold-pressed from the finest olives grown in Andalusia. Perfect for cooking, dressing salads, or as a dip for fresh bread.",
    image: "/placeholder.svg?height=400&width=400",
    prices: [
      { store: "Mercadona", price: 6.49, originalPrice: 8.99, url: "#" },
      { store: "Lidl", price: 6.99, url: "#" },
      { store: "Carrefour", price: 7.25, url: "#" },
      { store: "Dia", price: 7.49, url: "#" },
      { store: "Alcampo", price: 6.89, url: "#" },
    ],
    category: "oils",
    nutritionInfo: {
      calories: 884,
      fat: 100,
      carbs: 0,
      protein: 0,
      salt: 0,
    },
    ingredients: "100% Extra Virgin Olive Oil",
    allergens: "None",
  },
  {
    id: "2",
    name: "Fresh Avocados (Pack of 4)",
    description:
      "Ripe and ready-to-eat avocados. Rich in healthy fats and perfect for guacamole, salads, or as a nutritious snack.",
    image: "/placeholder.svg?height=400&width=400",
    prices: [
      { store: "Mercadona", price: 3.99, url: "#" },
      { store: "Lidl", price: 3.49, originalPrice: 4.99, url: "#" },
      { store: "Carrefour", price: 4.25, url: "#" },
      { store: "Dia", price: 4.49, url: "#" },
    ],
    category: "fruits",
    nutritionInfo: {
      calories: 160,
      fat: 15,
      carbs: 9,
      protein: 2,
      salt: 0.01,
    },
    ingredients: "Avocados",
    allergens: "None",
  },
  // Add more products as needed
]

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get("q")
  const category = searchParams.get("category")
  const id = searchParams.get("id")

  // Return a specific product by ID
  if (id) {
    const product = products.find((p) => p.id === id)
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }
    return NextResponse.json(product)
  }

  // Filter products by search query and/or category
  let filteredProducts = [...products]

  if (query) {
    filteredProducts = filteredProducts.filter((product) => product.name.toLowerCase().includes(query.toLowerCase()))
  }

  if (category) {
    filteredProducts = filteredProducts.filter((product) => product.category === category)
  }

  return NextResponse.json(filteredProducts)
}
