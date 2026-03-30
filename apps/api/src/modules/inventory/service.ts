import { db } from "@visyx/db/client";
import { products, services } from "@visyx/db/schema";
import { desc, eq, sql } from "drizzle-orm";

export class InventoryService {
  async getProducts() {
    return db
      .select()
      .from(products)
      .where(eq(products.isActive, true))
      .orderBy(desc(products.createdAt));
  }

  async getServices() {
    return db
      .select()
      .from(services)
      .where(eq(services.isActive, true))
      .orderBy(desc(services.createdAt));
  }

  async createProduct(data: {
    name: string;
    description?: string;
    type: string;
    stockQuantity: number;
    basePrice: number;
  }) {
    const [result] = await db
      .insert(products)
      .values({
        name: data.name,
        description: data.description,
        type: data.type,
        stockQuantity: data.stockQuantity,
        basePrice: String(data.basePrice),
      })
      .returning();
    return result;
  }

  async createService(data: {
    name: string;
    description?: string;
    basePrice: number;
  }) {
    const [result] = await db
      .insert(services)
      .values({
        name: data.name,
        description: data.description,
        basePrice: String(data.basePrice),
      })
      .returning();
    return result;
  }

  async deductStock(productId: string, quantity: number) {
    const [updated] = await db
      .update(products)
      .set({
        stockQuantity: sql`${products.stockQuantity} - ${quantity}`,
        updatedAt: new Date(),
      })
      .where(eq(products.id, productId))
      .returning();
    return updated;
  }
}

export const inventoryService = new InventoryService();
