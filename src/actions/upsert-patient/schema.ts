import z from "zod";

export const upsertPatientSchema = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(1, "O nome do paciente é obrigatório"),
  email: z.email("Email inválido"),
  phoneNumber: z
    .string()
    .trim()
    .min(1, "O número de telefone é obrigatório")
    .length(11, "Número de telefone inválido"),
  sex: z.enum(["male", "female"], { error: "Selecione o sexo" }),
});

export type UpsertPatientSchema = z.infer<typeof upsertPatientSchema>;
