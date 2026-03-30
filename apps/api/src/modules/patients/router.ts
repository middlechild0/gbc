import { z } from "zod";
import { protectedProcedure, router } from "../../trpc/init";
import { withAuditLog } from "../../trpc/middleware/withAudit";
import { hasPermission } from "../../trpc/middleware/withPermission";
import { patientService } from "./service";

const CreatePatientSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  dateOfBirth: z.string().optional(),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]).optional(),
  insuranceId: z.string().optional(),
});

export const patientsRouter = router({
  list: protectedProcedure
    .use(hasPermission("patients:view"))
    .query(async () => {
      return patientService.getPatients();
    }),

  getById: protectedProcedure
    .use(hasPermission("patients:view"))
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ input }) => {
      return patientService.getPatientById(input.id);
    }),

  create: protectedProcedure
    .use(hasPermission("patients:create"))
    .use(withAuditLog("patients:create", "patient"))
    .input(CreatePatientSchema)
    .mutation(async ({ input }) => {
      const patient = await patientService.createPatient(input);
      return { success: true, patient };
    }),
});
