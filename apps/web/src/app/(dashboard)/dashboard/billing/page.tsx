"use client";

import { trpc } from "@/trpc/client";
import { useState } from "react";
import { toast } from "sonner";

type InvoiceItem = {
  productId?: string;
  serviceId?: number;
  label: string;
  quantity: number;
  unitPrice: number;
};

export default function BillingPage() {
  const utils = trpc.useUtils();
  const { data: invoicesList, isLoading: loadingInvoices } = trpc.billing.listInvoices.useQuery();
  const { data: patients } = trpc.patients.list.useQuery();
  const { data: products } = trpc.inventory.listProducts.useQuery();
  const { data: services } = trpc.inventory.listServices.useQuery();

  const createInvoice = trpc.billing.createInvoice.useMutation({
    onSuccess: () => {
      toast.success("Invoice created!");
      utils.billing.listInvoices.invalidate();
      setItems([]);
      setSelectedPatientId("");
      setDiscount(0);
      setShowCreateForm(false);
    },
    onError: (err) => toast.error(err.message),
  });

  const confirmPayment = trpc.billing.confirmPayment.useMutation({
    onSuccess: () => {
      toast.success("Payment confirmed!");
      utils.billing.listInvoices.invalidate();
      utils.inventory.listProducts.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [discount, setDiscount] = useState(0);

  // Add a product line
  const addProduct = (productId: string) => {
    const product = products?.find((p) => p.id === productId);
    if (!product) return;
    setItems([...items, {
      productId: product.id,
      label: product.name,
      quantity: 1,
      unitPrice: Number(product.basePrice),
    }]);
  };

  // Add a service line
  const addService = (serviceId: number) => {
    const service = services?.find((s) => s.id === serviceId);
    if (!service) return;
    setItems([...items, {
      serviceId: service.id,
      label: service.name,
      quantity: 1,
      unitPrice: Number(service.basePrice),
    }]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const total = subtotal - discount;

  const handleCreateInvoice = () => {
    if (!selectedPatientId) return toast.error("Select a patient");
    if (!items.length) return toast.error("Add at least one item");
    createInvoice.mutate({
      patientId: selectedPatientId,
      items: items.map((item) => ({
        productId: item.productId,
        serviceId: item.serviceId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
      discountAmount: discount,
    });
  };

  const handlePay = (invoiceId: string, amount: string, method: "CASH" | "MPESA" | "SHA") => {
    confirmPayment.mutate({
      invoiceId,
      amount: Number(amount),
      method,
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Billing & Invoices</h1>
          <p className="text-muted-foreground">Create invoices and confirm payments.</p>
        </div>
        <button onClick={() => setShowCreateForm(!showCreateForm)}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          {showCreateForm ? "Cancel" : "+ New Invoice"}
        </button>
      </div>

      {/* ─── CREATE INVOICE FORM ─── */}
      {showCreateForm && (
        <div className="rounded-lg border bg-card p-6 shadow-sm space-y-4">
          <h2 className="font-semibold text-lg">Create Invoice</h2>

          {/* Patient select */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-muted-foreground">Patient *</label>
            <select value={selectedPatientId} onChange={(e) => setSelectedPatientId(e.target.value)}
              className="w-full md:w-1/2 rounded-md border px-3 py-2 text-sm">
              <option value="">Select a patient...</option>
              {patients?.map((p) => (
                <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
              ))}
            </select>
          </div>

          {/* Add items */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <label className="text-sm font-medium text-muted-foreground">Add Product</label>
              <select onChange={(e) => { if (e.target.value) addProduct(e.target.value); e.target.value = ""; }}
                className="w-full rounded-md border px-3 py-2 text-sm">
                <option value="">Select product...</option>
                {products?.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} — KSH {Number(p.basePrice).toLocaleString()} (Stock: {p.stockQuantity})</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-muted-foreground">Add Service</label>
              <select onChange={(e) => { if (e.target.value) addService(Number(e.target.value)); e.target.value = ""; }}
                className="w-full rounded-md border px-3 py-2 text-sm">
                <option value="">Select service...</option>
                {services?.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} — KSH {Number(s.basePrice).toLocaleString()}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Line items table */}
          {items.length > 0 && (
            <div className="rounded-md border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted">
                  <tr>
                    <th className="h-9 px-4 text-left font-medium text-muted-foreground">Item</th>
                    <th className="h-9 px-4 text-left font-medium text-muted-foreground">Qty</th>
                    <th className="h-9 px-4 text-left font-medium text-muted-foreground">Unit Price</th>
                    <th className="h-9 px-4 text-left font-medium text-muted-foreground">Subtotal</th>
                    <th className="h-9 px-4" />
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, i) => (
                    <tr key={i} className="border-t">
                      <td className="p-3">{item.label}</td>
                      <td className="p-3">
                        <input type="number" min={1} value={item.quantity}
                          onChange={(e) => { const newItems = [...items]; newItems[i].quantity = Number(e.target.value); setItems(newItems); }}
                          className="w-16 rounded border px-2 py-1 text-sm" />
                      </td>
                      <td className="p-3">
                        <input type="number" min={0} step="0.01" value={item.unitPrice}
                          onChange={(e) => { const newItems = [...items]; newItems[i].unitPrice = Number(e.target.value); setItems(newItems); }}
                          className="w-24 rounded border px-2 py-1 text-sm" />
                      </td>
                      <td className="p-3 font-medium">KSH {(item.quantity * item.unitPrice).toLocaleString()}</td>
                      <td className="p-3">
                        <button onClick={() => removeItem(i)} className="text-red-500 text-xs hover:underline">Remove</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Totals */}
          <div className="flex flex-col items-end gap-1 text-sm">
            <div>Subtotal: <span className="font-semibold">KSH {subtotal.toLocaleString()}</span></div>
            <div className="flex items-center gap-2">
              Discount: KSH
              <input type="number" min={0} value={discount}
                onChange={(e) => setDiscount(Number(e.target.value))}
                className="w-24 rounded border px-2 py-1 text-sm" />
            </div>
            <div className="text-lg font-bold">Total: KSH {total.toLocaleString()}</div>
          </div>

          <button onClick={handleCreateInvoice} disabled={createInvoice.isPending}
            className="rounded-md bg-primary px-6 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
            {createInvoice.isPending ? "Creating..." : "Create Invoice"}
          </button>
        </div>
      )}

      {/* ─── INVOICES LIST ─── */}
      <div className="rounded-md border bg-card shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="h-10 px-4 text-left font-medium text-muted-foreground">Date</th>
              <th className="h-10 px-4 text-left font-medium text-muted-foreground">Invoice</th>
              <th className="h-10 px-4 text-left font-medium text-muted-foreground">Subtotal</th>
              <th className="h-10 px-4 text-left font-medium text-muted-foreground">Discount</th>
              <th className="h-10 px-4 text-left font-medium text-muted-foreground">Total</th>
              <th className="h-10 px-4 text-left font-medium text-muted-foreground">Status</th>
              <th className="h-10 px-4 text-left font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loadingInvoices ? (
              <tr><td colSpan={7} className="p-4 text-center text-muted-foreground">Loading...</td></tr>
            ) : !invoicesList?.length ? (
              <tr><td colSpan={7} className="p-4 text-center text-muted-foreground">No invoices yet.</td></tr>
            ) : (
              invoicesList.map((inv) => (
                <tr key={inv.id} className="border-t hover:bg-muted/50">
                  <td className="p-4">{new Date(inv.createdAt).toLocaleDateString()}</td>
                  <td className="p-4 font-mono text-xs">{inv.id.slice(0, 8)}…</td>
                  <td className="p-4">KSH {Number(inv.subtotal).toLocaleString()}</td>
                  <td className="p-4">KSH {Number(inv.discountAmount).toLocaleString()}</td>
                  <td className="p-4 font-semibold">KSH {Number(inv.totalAmount).toLocaleString()}</td>
                  <td className="p-4">
                    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                      inv.status === "UNPAID"
                        ? "bg-red-100 text-red-700"
                        : "bg-green-100 text-green-700"
                    }`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="p-4">
                    {inv.status === "UNPAID" && (
                      <div className="flex gap-1">
                        <button onClick={() => handlePay(inv.id, inv.totalAmount, "CASH")}
                          disabled={confirmPayment.isPending}
                          className="rounded bg-green-600 px-2 py-1 text-xs text-white hover:bg-green-700 disabled:opacity-50">
                          Cash
                        </button>
                        <button onClick={() => handlePay(inv.id, inv.totalAmount, "MPESA")}
                          disabled={confirmPayment.isPending}
                          className="rounded bg-green-600 px-2 py-1 text-xs text-white hover:bg-green-700 disabled:opacity-50">
                          Mpesa
                        </button>
                        <button onClick={() => handlePay(inv.id, inv.totalAmount, "SHA")}
                          disabled={confirmPayment.isPending}
                          className="rounded bg-blue-600 px-2 py-1 text-xs text-white hover:bg-blue-700 disabled:opacity-50">
                          SHA
                        </button>
                      </div>
                    )}
                    {inv.status !== "UNPAID" && (
                      <span className="text-xs text-muted-foreground">Paid ✓</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
