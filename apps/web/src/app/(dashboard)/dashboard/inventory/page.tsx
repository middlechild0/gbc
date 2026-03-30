"use client";

import { trpc } from "@/trpc/client";
import { useState } from "react";
import { toast } from "sonner";

export default function InventoryPage() {
  const utils = trpc.useUtils();
  const { data: products, isLoading: loadingProducts } = trpc.inventory.listProducts.useQuery();
  const { data: services, isLoading: loadingServices } = trpc.inventory.listServices.useQuery();

  const createProduct = trpc.inventory.createProduct.useMutation({
    onSuccess: () => { toast.success("Product added!"); utils.inventory.listProducts.invalidate(); setShowProductForm(false); },
    onError: (err) => toast.error(err.message),
  });
  const createService = trpc.inventory.createService.useMutation({
    onSuccess: () => { toast.success("Service added!"); utils.inventory.listServices.invalidate(); setShowServiceForm(false); },
    onError: (err) => toast.error(err.message),
  });

  const [showProductForm, setShowProductForm] = useState(false);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [productForm, setProductForm] = useState({ name: "", description: "", type: "FRAME" as const, stockQuantity: 0, basePrice: 0 });
  const [serviceForm, setServiceForm] = useState({ name: "", description: "", basePrice: 0 });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Inventory & Services</h1>
        <p className="text-muted-foreground">Manage products (frames, lenses) and clinic services.</p>
      </div>

      {/* ─── PRODUCTS ─── */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">Products</h2>
          <button
            onClick={() => setShowProductForm(!showProductForm)}
            className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            {showProductForm ? "Cancel" : "+ Add Product"}
          </button>
        </div>

        {showProductForm && (
          <form
            onSubmit={(e) => { e.preventDefault(); createProduct.mutate(productForm); }}
            className="rounded-lg border bg-card p-4 shadow-sm space-y-3"
          >
            <div className="grid gap-3 md:grid-cols-3">
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground">Name *</label>
                <input required value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full rounded-md border px-3 py-2 text-sm" placeholder="e.g. Titanium Frame T-500" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground">Type</label>
                <select value={productForm.type} onChange={(e) => setProductForm({ ...productForm, type: e.target.value as any })}
                  className="w-full rounded-md border px-3 py-2 text-sm">
                  <option value="FRAME">Frame</option>
                  <option value="LENS">Lens</option>
                  <option value="ACCESSORY">Accessory</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground">Stock Qty</label>
                <input type="number" min={0} value={productForm.stockQuantity}
                  onChange={(e) => setProductForm({ ...productForm, stockQuantity: Number(e.target.value) })}
                  className="w-full rounded-md border px-3 py-2 text-sm" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground">Base Price (KSH)</label>
                <input type="number" min={0} step="0.01" value={productForm.basePrice}
                  onChange={(e) => setProductForm({ ...productForm, basePrice: Number(e.target.value) })}
                  className="w-full rounded-md border px-3 py-2 text-sm" />
              </div>
            </div>
            <button type="submit" disabled={createProduct.isPending}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
              {createProduct.isPending ? "Saving..." : "Save Product"}
            </button>
          </form>
        )}

        <div className="rounded-md border bg-card shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="h-10 px-4 text-left font-medium text-muted-foreground">Name</th>
                <th className="h-10 px-4 text-left font-medium text-muted-foreground">Type</th>
                <th className="h-10 px-4 text-left font-medium text-muted-foreground">Stock</th>
                <th className="h-10 px-4 text-left font-medium text-muted-foreground">Price (KSH)</th>
              </tr>
            </thead>
            <tbody>
              {loadingProducts ? (
                <tr><td colSpan={4} className="p-4 text-center text-muted-foreground">Loading...</td></tr>
              ) : !products?.length ? (
                <tr><td colSpan={4} className="p-4 text-center text-muted-foreground">No products yet.</td></tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} className="border-t hover:bg-muted/50">
                    <td className="p-4 font-medium">{p.name}</td>
                    <td className="p-4">{p.type}</td>
                    <td className="p-4">{p.stockQuantity}</td>
                    <td className="p-4">{Number(p.basePrice).toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── SERVICES ─── */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">Services</h2>
          <button
            onClick={() => setShowServiceForm(!showServiceForm)}
            className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            {showServiceForm ? "Cancel" : "+ Add Service"}
          </button>
        </div>

        {showServiceForm && (
          <form
            onSubmit={(e) => { e.preventDefault(); createService.mutate(serviceForm); }}
            className="rounded-lg border bg-card p-4 shadow-sm space-y-3"
          >
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground">Service Name *</label>
                <input required value={serviceForm.name} onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                  className="w-full rounded-md border px-3 py-2 text-sm" placeholder="e.g. Consultation" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground">Base Price (KSH)</label>
                <input type="number" min={0} step="0.01" value={serviceForm.basePrice}
                  onChange={(e) => setServiceForm({ ...serviceForm, basePrice: Number(e.target.value) })}
                  className="w-full rounded-md border px-3 py-2 text-sm" />
              </div>
            </div>
            <button type="submit" disabled={createService.isPending}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
              {createService.isPending ? "Saving..." : "Save Service"}
            </button>
          </form>
        )}

        <div className="rounded-md border bg-card shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="h-10 px-4 text-left font-medium text-muted-foreground">Service</th>
                <th className="h-10 px-4 text-left font-medium text-muted-foreground">Price (KSH)</th>
              </tr>
            </thead>
            <tbody>
              {loadingServices ? (
                <tr><td colSpan={2} className="p-4 text-center text-muted-foreground">Loading...</td></tr>
              ) : !services?.length ? (
                <tr><td colSpan={2} className="p-4 text-center text-muted-foreground">No services yet.</td></tr>
              ) : (
                services.map((s) => (
                  <tr key={s.id} className="border-t hover:bg-muted/50">
                    <td className="p-4 font-medium">{s.name}</td>
                    <td className="p-4">{Number(s.basePrice).toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
