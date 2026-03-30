import { z } from "zod";

export const CreateInvoiceSchema = z.object({
  visitId: z.string().uuid().optional(),
  patientId: z.string().uuid(),
  items: z.array(
    z.object({
      productId: z.string().uuid().optional(),
      serviceId: z.number().int().optional(),
      quantity: z.number().int().positive(),
      unitPrice: z.number().nonnegative(), // Doctor or cashier overrides the base price
    })
  ).min(1),
  discountAmount: z.number().nonnegative().optional(),
});

export const ConfirmPaymentSchema = z.object({
  invoiceId: z.string().uuid(),
  amount: z.number().positive(),
  method: z.enum(["CASH", "MPESA", "SHA"]),
  referenceId: z.string().optional(), // For Mpesa codes or SHA numbers
});
