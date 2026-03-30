"use client";

import PrescriptionForm from "@/components/consultation/PrescriptionForm";
import { useSearchParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export default function NewConsultationPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const visitId = searchParams.get("visitId") || "default-visit-id";
  const patientId = searchParams.get("patientId") || "default-patient-id";

  return (
    <div className="p-6">
      <button 
        onClick={() => router.back()} 
        className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to History
      </button>
      <PrescriptionForm visitId={visitId} patientId={patientId} />
    </div>
  );
}
