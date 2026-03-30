import { protectedProcedure, router } from "../../trpc/init";
import { hasPermission } from "../../trpc/middleware/withPermission";
import { AdvanceVisitSchema, CreateVisitSchema } from "./schemas";

export const queueRouter = router({
  listQueue: protectedProcedure
    .use(hasPermission("patients:view"))
    .query(async () => {
      // Placeholder for db.select().from(visits)...
      return [];
    }),

  createVisit: protectedProcedure
    .use(hasPermission("patients:create")) // Receptionist creates visits
    .input(CreateVisitSchema)
    .mutation(async ({ input }) => {
      // Create visit logic... depending on visitType sets status
      // e.g., FULL_CONSULTATION -> QUEUED_FOR_DOCTOR
      return { success: true, visitId: "dummy-uuid" };
    }),

  advanceVisit: protectedProcedure
    // Just a placeholder permission; any of these flows might need different perms 
    .use(hasPermission("patients:view"))
    .input(AdvanceVisitSchema)
    .mutation(async ({ input }) => {
      // Advance to next state: e.g. QUEUED_FOR_DOCTOR -> IN_CONSULTATION -> QUEUED_FOR_OPTICAL ...
      return { success: true };
    }),
});
