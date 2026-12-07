import z from "zod";

export const createAppointmentSchema = z.object({
  patientId: z.uuid(),
  doctorId: z.uuid(),
  date: z.iso.datetime(),
  appointmentPriceInCents: z.number().int().min(0),
});
