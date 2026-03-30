import { z } from "zod";

export const DeductStockSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().positive(),
});

export const CreateProductSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  type: z.enum(["FRAME", "LENS", "ACCESSORY"]),
  stockQuantity: z.number().int().nonnegative().default(0),
  basePrice: z.number().nonnegative(),
});

export const CreateServiceSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  basePrice: z.number().nonnegative(),
});
