import z from "zod";

export const upsertDoctorSchema = z
  .object({
    id: z.uuid().optional(),
    name: z.string().trim().min(1, "O nome é obrigatório"),
    specialty: z.string().trim().min(1, "A especialidade é obrigatória"),
    appointmentPriceInCents: z
      .number()
      .min(1, "O preço da consulta deve ser maior ou igual a zero"),
    availableFromWeekDay: z.number("deve ser número").min(0).max(6),
    availableToWeekDay: z.number("deve ser número").min(0).max(6),
    availableFromTime: z
      .string()
      .trim()
      .min(1, "O horário de início é obrigatório"),
    availableToTime: z
      .string()
      .trim()
      .min(1, "O horário de término é obrigatório"),
  })
  .refine(
    (data) => {
      return data.availableFromTime < data.availableToTime;
    },
    {
      message: "O horário de início não pode anterior ao horário de término.",
      path: ["availableToTime"],
    }
  );

export type UpsertDoctorSchemaType = z.infer<typeof upsertDoctorSchema>;
