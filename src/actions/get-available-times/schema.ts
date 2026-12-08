import z from "zod";

export const getAvailableTimeSchema = z.object({
  doctorId: z.uuid(),
  date: z.string(),
});

export type GetAvailableTimeSchema = z.infer<typeof getAvailableTimeSchema>;
