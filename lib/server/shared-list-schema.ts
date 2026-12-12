import { z } from "zod"

export const SharedItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  productId: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1).max(200),
  image: z.string().max(500).default(""),
  quantity: z.number().int().min(1).max(99),
  selectedStore: z.string().max(60),
  prices: z
    .array(
      z.object({
        store: z.string().max(60),
        price: z.number().min(0).max(100000),
        originalPrice: z.number().min(0).max(100000).optional(),
      }),
    )
    .max(20),
  purchased: z.boolean().optional(),
})

export const ItemsSchema = z.array(SharedItemSchema).min(1).max(100)

export const CreateSharedListSchema = z.object({
  name: z.string().trim().min(1).max(80).default("Shopping list"),
  items: ItemsSchema,
  editable: z.boolean().default(false),
})

export const UpdateSharedListSchema = z.object({ items: ItemsSchema.or(z.array(SharedItemSchema).max(0)) })

export const TOKEN_RE = /^[A-Za-z0-9_-]{16,40}$/
