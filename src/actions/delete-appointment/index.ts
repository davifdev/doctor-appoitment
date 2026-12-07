"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { db } from "@/db";
import { appointmentsTable } from "@/db/schema";
import { auth } from "@/lib/auth";
import { actionClient } from "@/lib/safe-action";

import { deleteAppointmentSchema } from "./schema";

export const deleteAppointment = actionClient
  .schema(deleteAppointmentSchema)
  .action(async ({ parsedInput: data }) => {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      throw new Error("Usuário não autenticado");
    }

    const clinicId = session.user.clinic?.id;

    if (!clinicId) {
      throw new Error("Clínica não encontrada");
    }

    const appointment = await db.query.appointmentsTable.findFirst({
      where: eq(appointmentsTable.id, data.id),
    });

    if (!appointment) {
      throw new Error("Agendamento não encontrado");
    }

    if (appointment.clinicId !== clinicId) {
      throw new Error("Você não tem permissão para excluir este agendamento");
    }

    await db.delete(appointmentsTable).where(eq(appointmentsTable.id, data.id));

    revalidatePath("/appointments");
  });
