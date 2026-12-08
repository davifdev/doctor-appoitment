import z from "zod";

export const createAppointmentSchema = z.object({
  patientId: z.uuid(),
  doctorId: z.uuid(),
  date: z.iso.datetime(),
  time: z.string().min(1, "Time is required"),
  appointmentPriceInCents: z.number().int().min(0),
});
