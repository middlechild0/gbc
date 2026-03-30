import { db } from "@visyx/db/client";
import { patients } from "@visyx/db/schema";
import { desc, eq } from "drizzle-orm";

export class PatientService {
  async getPatients() {
    return db
      .select()
      .from(patients)
      .where(eq(patients.isActive, true))
      .orderBy(desc(patients.createdAt))
      .limit(200);
  }

  async getPatientById(id: string) {
    const [patient] = await db
      .select()
      .from(patients)
      .where(eq(patients.id, id))
      .limit(1);
    return patient ?? null;
  }

  async createPatient(data: {
    firstName: string;
    lastName: string;
    phone?: string;
    email?: string;
    dateOfBirth?: string;
    gender?: string;
    insuranceId?: string;
  }) {
    const [result] = await db
      .insert(patients)
      .values({
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        email: data.email,
        dateOfBirth: data.dateOfBirth,
        gender: data.gender,
        insuranceId: data.insuranceId,
      })
      .returning();
    return result;
  }
}

export const patientService = new PatientService();
