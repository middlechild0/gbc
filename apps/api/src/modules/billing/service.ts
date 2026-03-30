import { db } from "@visyx/db/client";
import { invoices, invoiceItems, payments, products } from "@visyx/db/schema";
import { desc, eq, sql } from "drizzle-orm";

export class BillingService {
  async createInvoice(data: {
    visitId?: string;
    patientId: string;
    doctorId?: string;
    cashierId?: string;
    items: Array<{
      productId?: string;
      serviceId?: number;
      quantity: number;
      unitPrice: number;
    }>;
    discountAmount?: number;
  }) {
    // Calculate totals
    let subtotal = 0;
    for (const item of data.items) {
      subtotal += item.quantity * item.unitPrice;
    }
    const discount = data.discountAmount ?? 0;
    const totalAmount = subtotal - discount;

    // Use transaction to insert invoice + items atomically
    const result = await db.transaction(async (tx) => {
      const [invoice] = await tx
        .insert(invoices)
        .values({
          visitId: data.visitId,
          patientId: data.patientId,
          doctorId: data.doctorId,
          cashierId: data.cashierId,
          subtotal: String(subtotal),
          discountAmount: String(discount),
          totalAmount: String(totalAmount),
          status: "UNPAID",
        })
        .returning();
      
      if (!invoice) throw new Error("Failed to create invoice");

      // Insert invoice items
      const itemRows = data.items.map((item) => ({
        invoiceId: invoice.id,
        productId: item.productId,
        serviceId: item.serviceId,
        quantity: item.quantity,
        unitPrice: String(item.unitPrice),
        subtotal: String(item.quantity * item.unitPrice),
      }));

      await tx.insert(invoiceItems).values(itemRows);

      return invoice;
    });

    return result;
  }

  async confirmPayment(data: {
    invoiceId: string;
    amount: number;
    method: string;
    referenceId?: string;
    receivedById?: string;
  }) {
    return db.transaction(async (tx) => {
      // Insert payment record
      const [payment] = await tx
        .insert(payments)
        .values({
          invoiceId: data.invoiceId,
          amount: String(data.amount),
          method: data.method,
          referenceId: data.referenceId,
          receivedById: data.receivedById,
        })
        .returning();

      // Update invoice status based on payment method
      const statusMap: Record<string, string> = {
        CASH: "PAID_CASH",
        MPESA: "PAID_MPESA",
        SHA: "PAID_SHA",
      };

      const [invoice] = await tx
        .update(invoices)
        .set({
          status: statusMap[data.method] || "PAID_CASH",
          updatedAt: new Date(),
        })
        .where(eq(invoices.id, data.invoiceId))
        .returning();

      // Deduct stock for any product items on this invoice
      const items = await tx
        .select()
        .from(invoiceItems)
        .where(eq(invoiceItems.invoiceId, data.invoiceId));

      for (const item of items) {
        if (item.productId) {
          await tx
            .update(products)
            .set({
              stockQuantity: sql`${products.stockQuantity} - ${item.quantity}`,
              updatedAt: new Date(),
            })
            .where(eq(products.id, item.productId));
        }
      }

      return { payment, invoice };
    });
  }

  async getInvoices() {
    return db
      .select()
      .from(invoices)
      .orderBy(desc(invoices.createdAt))
      .limit(200);
  }

  async getInvoiceById(id: string) {
    const [invoice] = await db
      .select()
      .from(invoices)
      .where(eq(invoices.id, id))
      .limit(1);

    if (!invoice) return null;

    const items = await db
      .select()
      .from(invoiceItems)
      .where(eq(invoiceItems.invoiceId, id));

    const invoicePayments = await db
      .select()
      .from(payments)
      .where(eq(payments.invoiceId, id));

    return { ...invoice, items, payments: invoicePayments };
  }
}

export const billingService = new BillingService();
