import { protectedProcedure, router } from "../../trpc/init";
import { hasPermission } from "../../trpc/middleware/withPermission";
import { CreateProductSchema, CreateServiceSchema, DeductStockSchema } from "./schemas";
import { inventoryService } from "./service";

export const inventoryRouter = router({
  listProducts: protectedProcedure
    .use(hasPermission("inventory:view"))
    .query(async () => {
      return inventoryService.getProducts();
    }),

  listServices: protectedProcedure
    .query(async () => {
      return inventoryService.getServices();
    }),

  createProduct: protectedProcedure
    .use(hasPermission("inventory:manage_orders"))
    .input(CreateProductSchema)
    .mutation(async ({ input }) => {
      const product = await inventoryService.createProduct(input);
      return { success: true, product };
    }),

  createService: protectedProcedure
    .use(hasPermission("inventory:manage_orders"))
    .input(CreateServiceSchema)
    .mutation(async ({ input }) => {
      const service = await inventoryService.createService(input);
      return { success: true, service };
    }),

  deductStock: protectedProcedure
    .use(hasPermission("inventory:record_stock_movement"))
    .input(DeductStockSchema)
    .mutation(async ({ input }) => {
      const updated = await inventoryService.deductStock(input.productId, input.quantity);
      return { success: true, product: updated };
    }),
});
