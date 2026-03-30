import { db } from "@visyx/db/client";
import { consultations } from "@visyx/db/schema";
import { desc } from "drizzle-orm";

export class ConsultationService {
  async createConsultation(data: any) {
    const [result] = await db.insert(consultations).values({
      visitId: data.visitId,
      patientId: data.patientId,
      doctorId: data.doctorId,
      visualAcuity: data.visualAcuity,
      chiefComplaint: data.chiefComplaint,
      presentingHistory: data.presentingHistory,
      pastOcularHistory: data.pastOcularHistory,
      medicalHistory: data.medicalHistory,
      medications: data.medications,
      familyHistory: data.familyHistory,
      externalExam: data.externalExam,
      pupils: data.pupils,
      anteriorSegment: data.anteriorSegment,
      iopMmhg: data.iopMmhg,
      posteriorSegment: data.posteriorSegment,
      coverTest: data.coverTest,
      fundoscopy: data.fundoscopy,
      motility: data.motility,
      findings: data.findings,
      prescription: data.prescription,
      lensDescription: data.lensDescription,
      frameRecommendation: data.frameRecommendation,
      commentsAdvice: data.commentsAdvice,
      diagnosis: data.diagnosis,
      followUpDate: data.followUpDate ? new Date(data.followUpDate).toISOString() : null,
      referredTo: data.referredTo,
    }).returning();
    
    return result;
  }

  async getConsultations() {
    return db.select().from(consultations).orderBy(desc(consultations.createdAt)).limit(100);
  }
}

export const consultationService = new ConsultationService();
