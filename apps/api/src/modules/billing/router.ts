import { z } from "zod";
import { protectedProcedure, router } from "../../trpc/init";
import { hasPermission } from "../../trpc/middleware/withPermission";
import { insuranceRouter } from "./insurance/router";
import { ConfirmPaymentSchema, CreateInvoiceSchema } from "./schemas";
import { billingService } from "./service";

export const billingRouter = router({
  insurance: insuranceRouter,

  createInvoice: protectedProcedure
    .use(hasPermission("billing:create_invoice"))
    .input(CreateInvoiceSchema)
    .mutation(async ({ input, ctx }) => {
      const invoice = await billingService.createInvoice({
        ...input,
        doctorId: ctx.authUserId!,
      });
      return { success: true, invoice };
    }),

  confirmPayment: protectedProcedure
    .use(hasPermission("billing:record_payment"))
    .input(ConfirmPaymentSchema)
    .mutation(async ({ input, ctx }) => {
      const result = await billingService.confirmPayment({
        ...input,
        receivedById: ctx.authUserId!,
      });
      return { success: true, ...result };
    }),

  listInvoices: protectedProcedure
    .use(hasPermission("billing:view_invoices"))
    .query(async () => {
      return billingService.getInvoices();
    }),

  getInvoice: protectedProcedure
    .use(hasPermission("billing:view_invoices"))
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ input }) => {
      return billingService.getInvoiceById(input.id);
    }),
});
