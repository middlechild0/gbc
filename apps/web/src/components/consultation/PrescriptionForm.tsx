"use client";

import React, { useState } from "react";
import styles from "./consultation.module.css";
import { trpc } from "@/trpc/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function PrescriptionForm({ visitId, patientId }: { visitId: string, patientId: string }) {
  const router = useRouter();
  
  // Data State
  const [visionRight, setVisionRight] = useState({ uncorrectedDist: "", uncorrectedNear: "", correctedDist: "", correctedNear: "", pinhole: "" });
  const [visionLeft, setVisionLeft] = useState({ uncorrectedDist: "", uncorrectedNear: "", correctedDist: "", correctedNear: "", pinhole: "" });
  
  const [rxRight, setRxRight] = useState({ sph: "", cyl: "", axis: "", add: "", prism: "" });
  const [rxLeft, setRxLeft] = useState({ sph: "", cyl: "", axis: "", add: "", prism: "" });

  const [form, setForm] = useState({
    chiefComplaint: "",
    presentingHistory: "",
    medicalHistory: "",
    medications: "",
    pastOcularHistory: "",
    familyHistory: "",
    externalExam: "",
    pupils: "",
    anteriorSegment: "",
    iopMmhg: "",
    posteriorSegment: "",
    coverTest: "",
    fundoscopy: "",
    motility: "",
    findings: "",
    lensDescription: "",
    frameRecommendation: "",
    commentsAdvice: "",
    referredTo: ""
  });

  const createConsultation = trpc.consultations.create.useMutation({
    onSuccess: () => {
      toast.success("Prescription saved successfully!");
      router.push("/consultations");
    },
    onError: (error) => {
      toast.error(`Error saving prescription: ${error.message}`);
    }
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleVisionChange = (eye: "Right" | "Left", field: string, value: string) => {
    if (eye === "Right") setVisionRight({ ...visionRight, [field]: value });
    else setVisionLeft({ ...visionLeft, [field]: value });
  };

  const handleRxChange = (eye: "Right" | "Left", field: string, value: string) => {
    if (eye === "Right") setRxRight({ ...rxRight, [field]: value });
    else setRxLeft({ ...rxLeft, [field]: value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createConsultation.mutate({
      visitId,
      patientId,
      visualAcuity: { right: visionRight, left: visionLeft },
      prescription: { right: rxRight, left: rxLeft },
      ...form
    });
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Ophthalmic Examination & Prescription Form</h1>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Visual Acuity Section */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>1. Visual Acuity</h2>
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Eye</th>
                  <th>Uncorrected Distance</th>
                  <th>Uncorrected Near</th>
                  <th>Corrected Distance</th>
                  <th>Corrected Near</th>
                  <th>Pinhole / Notes</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Right (R)</strong></td>
                  <td><input className={styles.input} value={visionRight.uncorrectedDist} onChange={e => handleVisionChange("Right", "uncorrectedDist", e.target.value)} /></td>
                  <td><input className={styles.input} value={visionRight.uncorrectedNear} onChange={e => handleVisionChange("Right", "uncorrectedNear", e.target.value)} /></td>
                  <td><input className={styles.input} value={visionRight.correctedDist} onChange={e => handleVisionChange("Right", "correctedDist", e.target.value)} /></td>
                  <td><input className={styles.input} value={visionRight.correctedNear} onChange={e => handleVisionChange("Right", "correctedNear", e.target.value)} /></td>
                  <td><input className={styles.input} value={visionRight.pinhole} onChange={e => handleVisionChange("Right", "pinhole", e.target.value)} /></td>
                </tr>
                <tr>
                  <td><strong>Left (L)</strong></td>
                  <td><input className={styles.input} value={visionLeft.uncorrectedDist} onChange={e => handleVisionChange("Left", "uncorrectedDist", e.target.value)} /></td>
                  <td><input className={styles.input} value={visionLeft.uncorrectedNear} onChange={e => handleVisionChange("Left", "uncorrectedNear", e.target.value)} /></td>
                  <td><input className={styles.input} value={visionLeft.correctedDist} onChange={e => handleVisionChange("Left", "correctedDist", e.target.value)} /></td>
                  <td><input className={styles.input} value={visionLeft.correctedNear} onChange={e => handleVisionChange("Left", "correctedNear", e.target.value)} /></td>
                  <td><input className={styles.input} value={visionLeft.pinhole} onChange={e => handleVisionChange("Left", "pinhole", e.target.value)} /></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Clinical History Section */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>2. History & Chief Complaint</h2>
          <div className={styles.grid}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Chief Complaint</label>
              <textarea className={styles.textarea} name="chiefComplaint" value={form.chiefComplaint} onChange={handleChange} />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Presenting History</label>
              <textarea className={styles.textarea} name="presentingHistory" value={form.presentingHistory} onChange={handleChange} />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Medical History</label>
              <textarea className={styles.textarea} name="medicalHistory" value={form.medicalHistory} onChange={handleChange} />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Medications</label>
              <textarea className={styles.textarea} name="medications" value={form.medications} onChange={handleChange} />
            </div>
          </div>
        </section>

        {/* Examination Section */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>3. Examination & Findings</h2>
          <div className={styles.grid}>
            <div className={styles.formGroup}>
              <label className={styles.label}>External Exam</label>
              <input className={styles.input} name="externalExam" value={form.externalExam} onChange={handleChange} />
            </div>
             <div className={styles.formGroup}>
              <label className={styles.label}>Pupils</label>
              <input className={styles.input} name="pupils" value={form.pupils} onChange={handleChange} />
            </div>
             <div className={styles.formGroup}>
              <label className={styles.label}>Anterior Segment</label>
              <input className={styles.input} name="anteriorSegment" value={form.anteriorSegment} onChange={handleChange} />
            </div>
             <div className={styles.formGroup}>
              <label className={styles.label}>IOP (mmHg)</label>
              <input className={styles.input} name="iopMmhg" value={form.iopMmhg} onChange={handleChange} placeholder="R: __ L: __" />
            </div>
             <div className={styles.formGroup}>
              <label className={styles.label}>Posterior Segment</label>
              <input className={styles.input} name="posteriorSegment" value={form.posteriorSegment} onChange={handleChange} />
            </div>
             <div className={styles.formGroup}>
              <label className={styles.label}>Fundoscopy Findings</label>
              <textarea className={styles.textarea} name="fundoscopy" value={form.fundoscopy} onChange={handleChange} />
            </div>
          </div>
        </section>

        {/* Prescription (Spectacles Rx) Section */}
        <section className={styles.section}>
           <h2 className={styles.sectionTitle}>4. Prescription (Spectacles Rx)</h2>
           <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Eye</th>
                  <th>SPH</th>
                  <th>CYL</th>
                  <th>AXIS</th>
                  <th>ADD</th>
                  <th>PRISM</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Right (R)</strong></td>
                  <td><input className={styles.input} value={rxRight.sph} onChange={e => handleRxChange("Right", "sph", e.target.value)} /></td>
                  <td><input className={styles.input} value={rxRight.cyl} onChange={e => handleRxChange("Right", "cyl", e.target.value)} /></td>
                  <td><input className={styles.input} value={rxRight.axis} onChange={e => handleRxChange("Right", "axis", e.target.value)} /></td>
                  <td><input className={styles.input} value={rxRight.add} onChange={e => handleRxChange("Right", "add", e.target.value)} /></td>
                  <td><input className={styles.input} value={rxRight.prism} onChange={e => handleRxChange("Right", "prism", e.target.value)} /></td>
                </tr>
                <tr>
                   <td><strong>Left (L)</strong></td>
                  <td><input className={styles.input} value={rxLeft.sph} onChange={e => handleRxChange("Left", "sph", e.target.value)} /></td>
                  <td><input className={styles.input} value={rxLeft.cyl} onChange={e => handleRxChange("Left", "cyl", e.target.value)} /></td>
                  <td><input className={styles.input} value={rxLeft.axis} onChange={e => handleRxChange("Left", "axis", e.target.value)} /></td>
                  <td><input className={styles.input} value={rxLeft.add} onChange={e => handleRxChange("Left", "add", e.target.value)} /></td>
                  <td><input className={styles.input} value={rxLeft.prism} onChange={e => handleRxChange("Left", "prism", e.target.value)} /></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className={styles.grid} style={{ marginTop: '16px' }}>
             <div className={styles.formGroup}>
              <label className={styles.label}>Lens Description</label>
              <input className={styles.input} name="lensDescription" value={form.lensDescription} onChange={handleChange} />
            </div>
             <div className={styles.formGroup}>
              <label className={styles.label}>Frame Recommendation</label>
              <input className={styles.input} name="frameRecommendation" value={form.frameRecommendation} onChange={handleChange} />
            </div>
          </div>
        </section>

        {/* Final Notes */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>5. Comments & Recommendations</h2>
          <div className={styles.formGroup}>
            <label className={styles.label}>Comments & Advice</label>
            <textarea className={styles.textarea} name="commentsAdvice" value={form.commentsAdvice} onChange={handleChange} />
          </div>
          <div className={styles.grid}>
             <div className={styles.formGroup}>
              <label className={styles.label}>Referred To</label>
              <input className={styles.input} name="referredTo" value={form.referredTo} onChange={handleChange} />
            </div>
          </div>
        </section>

        <button type="submit" className={styles.button} disabled={createConsultation.isPending}>
          {createConsultation.isPending ? "Saving..." : "Save Prescription"}
        </button>

      </form>
    </div>
  );
}
