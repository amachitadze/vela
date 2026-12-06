/**
 * Maps product names (Spanish or English) to TheMealDB ingredient names, so recipes
 * can be suggested from what's in the shopping list. Order matters: first match wins.
 */
const RULES: [RegExp, string][] = [
  [/pechuga|chicken breast|solomillo de pollo/i, "chicken_breast"],
  [/pollo|chicken/i, "chicken"],
  [/chorizo/i, "chorizo"],
  [/jam[oó]n|\bham\b|lomo embuchado/i, "ham"],
  [/at[uú]n|tuna/i, "tuna"],
  [/salm[oó]n|salmon/i, "salmon"],
  [/sardina|sardine/i, "sardines"],
  [/mejill[oó]n|mussel/i, "mussels"],
  [/huevo|\beggs?\b/i, "eggs"],
  [/manchego/i, "manchego"],
  [/queso|cheese/i, "cheese"],
  [/yogur|yogurt/i, "yogurt"],
  [/mantequilla|butter/i, "butter"],
  [/leche|\bmilk\b/i, "milk"],
  [/arroz|\brice\b/i, "rice"],
  [/macarr|maccheroni|macaroni/i, "macaroni"],
  [/garbanzo|chickpea/i, "chickpeas"],
  [/espinaca|spinach/i, "spinach"],
  [/pimiento|piquillo|pepper/i, "red_pepper"],
  [/tomate|tomato|passata/i, "tomatoes"],
  [/patata|potato/i, "potatoes"],
  [/aceite de oliva|olive oil/i, "olive_oil"],
  [/pl[aá]tano|banana/i, "banana"],
  [/naranja|orange/i, "orange"],
  [/fresa|strawberr/i, "strawberries"],
  [/vino tinto|crianza|rioja|ribera|red wine/i, "red_wine"],
  [/vino blanco|verdejo|rueda|cava|white wine/i, "white_wine"],
  [/cerveza|\bbeer\b/i, "beer"],
  [/\bpan\b|bread|molde|baguette/i, "bread"],
  [/harina|flour/i, "flour"],
  [/az[uú]car|sugar/i, "sugar"],
]

export function ingredientFor(productName: string): string | null {
  for (const [re, ing] of RULES) if (re.test(productName)) return ing
  return null
}

export function ingredientsFromNames(names: string[], max = 6): string[] {
  const out: string[] = []
  for (const n of names) {
    const ing = ingredientFor(n)
    if (ing && !out.includes(ing)) out.push(ing)
    if (out.length >= max) break
  }
  return out
}

export const pretty = (ing: string) => ing.replace(/_/g, " ")

export interface RecipeSummary {
  id: string
  title: string
  image: string
  /** Which of the requested ingredients this recipe uses */
  matched: string[]
  // Details (filled for the recipes shown in cards)
  description?: string
  category?: string | null
  area?: string | null
  steps?: number
  ingredientCount?: number
  /** Ingredient names as listed by the recipe (when details were loaded) */
  ingredientNames?: string[]
  featured?: boolean
}

export interface RecipeDetail {
  id: string
  title: string
  image: string
  category: string | null
  area: string | null
  instructions: string[]
  ingredients: { name: string; measure: string }[]
  youtube: string | null
  source: string | null
}
