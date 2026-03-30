import { z } from "zod";

export const CreateVisitSchema = z.object({
  patientId: z.string().uuid(),
  branchId: z.number().int().optional(),
  visitType: z.enum(["FULL_CONSULTATION", "OPTICAL_ONLY", "CONSULT_ONLY"]),
});

export const AdvanceVisitSchema = z.object({
  visitId: z.string().uuid(),
});
