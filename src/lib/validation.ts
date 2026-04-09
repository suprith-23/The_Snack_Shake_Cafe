import { z } from "zod";
import { MENU_CATEGORIES } from "@/lib/constants";

export const menuItemInputSchema = z.object({
  name: z.string().min(2).max(80),
  price: z.number().positive().max(10000),
  category: z.enum(MENU_CATEGORIES),
  image: z.string().url().optional().default(""),
  isBestSeller: z.boolean().optional().default(false),
  isRecommended: z.boolean().optional().default(false),
  tags: z.array(z.string().min(1).max(24)).optional().default([]),
});

export const orderCreateSchema = z.object({
  orderType: z.enum(["dine-in", "takeaway"]),
  couponCode: z.string().trim().max(40).optional().default(""),
  customer: z
    .object({
      name: z.string().max(60).optional().default(""),
      email: z.email().max(120).optional().default(""),
      phone: z.string().max(16).optional().default(""),
      table: z.string().max(10).optional().default(""),
    })
    .optional(),
  items: z
    .array(
      z.object({
        menuItemId: z.string().min(1),
        name: z.string().min(1),
        unitPrice: z.number().positive(),
        qty: z.number().int().positive().max(99),
        image: z.string().optional().default(""),
      }),
    )
    .min(1),
  notes: z.string().max(240).optional().default(""),
});


