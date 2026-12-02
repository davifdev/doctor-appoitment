import z from "zod";

export const deleteDoctorSchema = z.object({
  id: z.uuid(),
});

export type DeleteDoctorSchemaType = z.infer<typeof deleteDoctorSchema>;
