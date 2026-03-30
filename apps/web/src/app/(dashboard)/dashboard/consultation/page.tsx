"use client";

import { trpc } from "@/trpc/client";
import Link from "next/link";
import { PlusCircle } from "lucide-react";

export default function ConsultationsPage() {
  const { data: consultations, isLoading, error } = trpc.consultations.list.useQuery();

  if (isLoading) return <div className="p-6">Loading consultations...</div>;
  if (error) return <div className="p-6">Error loading consultations: {error.message}</div>;

  return (
    <div className="space-y-8 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Consultations History</h1>
          <p className="text-muted-foreground">Recent prescriptions and ophthalmic records.</p>
        </div>
        <Link 
          href="/dashboard/consultation/new" 
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2"
        >
          <PlusCircle className="h-4 w-4" />
          New Prescription
        </Link>
      </div>

      <div className="rounded-md border bg-card text-card-foreground shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
              <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground">Date</th>
              <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground">Chief Complaint</th>
              <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground">Lens Description</th>
              <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground">Referred To</th>
            </tr>
          </thead>
          <tbody>
            {!consultations || consultations.length === 0 ? (
              <tr className="border-b transition-colors">
                <td colSpan={4} className="p-4 text-center text-muted-foreground">No prescriptions found.</td>
              </tr>
            ) : (
              consultations.map((c) => (
                <tr key={c.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                  <td className="p-4">{new Date(c.createdAt).toLocaleDateString()}</td>
                  <td className="p-4">{c.chiefComplaint || "N/A"}</td>
                  <td className="p-4">{c.lensDescription || "N/A"}</td>
                  <td className="p-4">{c.referredTo || "N/A"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}