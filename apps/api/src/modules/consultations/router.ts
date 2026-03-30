import { z } from "zod";
import { protectedProcedure, router } from "../../trpc/init";
import { consultationService } from "./service";
import { withAuditLog } from "../../trpc/middleware/withAudit";
import { hasPermission } from "../../trpc/middleware/withPermission";

export const consultationsRouter = router({
  create: protectedProcedure
    .input(z.object({
      visitId: z.string().uuid(),
      patientId: z.string().uuid(),
      visualAcuity: z.any().optional(),
      chiefComplaint: z.string().optional(),
      presentingHistory: z.string().optional(),
      pastOcularHistory: z.string().optional(),
      medicalHistory: z.string().optional(),
      medications: z.string().optional(),
      familyHistory: z.string().optional(),
      externalExam: z.string().optional(),
      pupils: z.string().optional(),
      anteriorSegment: z.string().optional(),
      iopMmhg: z.string().optional(),
      posteriorSegment: z.string().optional(),
      coverTest: z.string().optional(),
      fundoscopy: z.string().optional(),
      motility: z.string().optional(),
      findings: z.string().optional(),
      prescription: z.any().optional(),
      lensDescription: z.string().optional(),
      frameRecommendation: z.string().optional(),
      commentsAdvice: z.string().optional(),
      diagnosis: z.any().optional(),
      followUpDate: z.string().optional(),
      referredTo: z.string().optional()
    }))
    .use(hasPermission("consultations:create"))
    .use(withAuditLog("consultations:create", "consultation"))
    .mutation(async ({ input, ctx }) => {
      // Create logic goes here...
      return consultationService.createConsultation({ ...input, doctorId: ctx.authUserId! });
    }),
    
  list: protectedProcedure
    .use(hasPermission("consultations:view"))
    .query(async () => {
      return consultationService.getConsultations();
    }),
});
