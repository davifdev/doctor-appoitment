"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { db } from "@/db";
import { patientsTable } from "@/db/schema";
import { auth } from "@/lib/auth";
import { actionClient } from "@/lib/safe-action";

import { deletePatientSchema } from "./schema";

export const deletePatient = actionClient
  .schema(deletePatientSchema)
  .action(async ({ parsedInput: data }) => {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      throw new Error("Usuário não autenticado");
    }

    if (!session.user.clinic?.id) {
      throw new Error("Clínica não encontrada");
    }

    const patient = await db.query.patientsTable.findFirst({
      where: eq(patientsTable.id, data.id),
    });

    if (!patient) {
      throw new Error("Paciente não encontrado");
    }

    if (patient.clinicId !== session.user.clinic.id) {
      throw new Error("Você não tem permissão para deletar este paciente");
    }

    await db.delete(patientsTable).where(eq(patientsTable.id, data.id));
    revalidatePath("/patients");
  });
