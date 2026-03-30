"use client";

import { trpc } from "@/trpc/client";
import { useState } from "react";
import { toast } from "sonner";

export default function PatientsPage() {
  const utils = trpc.useUtils();
  const { data: patients, isLoading } = trpc.patients.list.useQuery();
  const createPatient = trpc.patients.create.useMutation({
    onSuccess: () => {
      toast.success("Patient created successfully!");
      utils.patients.list.invalidate();
      setShowForm(false);
      setForm({ firstName: "", lastName: "", phone: "", email: "", gender: "", insuranceId: "" });
    },
    onError: (err: any) => toast.error(err.message),
  });

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    gender: "",
    insuranceId: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createPatient.mutate({
      firstName: form.firstName,
      lastName: form.lastName,
      phone: form.phone || undefined,
      email: form.email || undefined,
      gender: (form.gender as "MALE" | "FEMALE" | "OTHER") || undefined,
      insuranceId: form.insuranceId || undefined,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Patients</h1>
          <p className="text-muted-foreground">Manage clinic patients.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          {showForm ? "Cancel" : "+ New Patient"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-lg border bg-card p-6 shadow-sm space-y-4">
          <h2 className="font-semibold text-lg">Register Patient</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <label className="text-sm font-medium text-muted-foreground">First Name *</label>
              <input
                required
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="w-full rounded-md border px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-muted-foreground">Last Name *</label>
              <input
                required
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="w-full rounded-md border px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-muted-foreground">Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-md border px-3 py-2 text-sm"
                placeholder="0724 xxx xxx"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-muted-foreground">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-md border px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-muted-foreground">Gender</label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full rounded-md border px-3 py-2 text-sm"
              >
                <option value="">Select...</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-muted-foreground">Insurance ID (SHA)</label>
              <input
                value={form.insuranceId}
                onChange={(e) => setForm({ ...form, insuranceId: e.target.value })}
                className="w-full rounded-md border px-3 py-2 text-sm"
                placeholder="SHA member number"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={createPatient.isPending}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {createPatient.isPending ? "Saving..." : "Save Patient"}
          </button>
        </form>
      )}

      <div className="rounded-md border bg-card shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="h-10 px-4 text-left font-medium text-muted-foreground">Name</th>
              <th className="h-10 px-4 text-left font-medium text-muted-foreground">Phone</th>
              <th className="h-10 px-4 text-left font-medium text-muted-foreground">Gender</th>
              <th className="h-10 px-4 text-left font-medium text-muted-foreground">Insurance</th>
              <th className="h-10 px-4 text-left font-medium text-muted-foreground">Registered</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={5} className="p-4 text-center text-muted-foreground">Loading...</td></tr>
            ) : !patients?.length ? (
              <tr><td colSpan={5} className="p-4 text-center text-muted-foreground">No patients registered yet.</td></tr>
            ) : (
              patients.map((p) => (
                <tr key={p.id} className="border-t hover:bg-muted/50">
                  <td className="p-4 font-medium">{p.firstName} {p.lastName}</td>
                  <td className="p-4">{p.phone || "—"}</td>
                  <td className="p-4">{p.gender || "—"}</td>
                  <td className="p-4">{p.insuranceId || "—"}</td>
                  <td className="p-4">{new Date(p.createdAt).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
