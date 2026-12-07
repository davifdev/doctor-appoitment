import z from "zod";

export const deletePatientSchema = z.object({
  id: z.uuid(),
});

export type DeletePatientSchemaType = z.infer<typeof deletePatientSchema>;
