"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { db } from "@/db";
import { appointmentsTable, doctorsTable, patientsTable } from "@/db/schema";
import { auth } from "@/lib/auth";
import { actionClient } from "@/lib/safe-action";

import { createAppointmentSchema } from "./schema";

export const createAppointment = actionClient
  .schema(createAppointmentSchema)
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

    const [patient, doctor] = await Promise.all([
      db.query.patientsTable.findFirst({
        where: and(
          eq(patientsTable.id, data.patientId),
          eq(patientsTable.clinicId, clinicId)
        ),
        columns: { id: true },
      }),
      db.query.doctorsTable.findFirst({
        where: and(
          eq(doctorsTable.id, data.doctorId),
          eq(doctorsTable.clinicId, clinicId)
        ),
        columns: { id: true },
      }),
    ]);

    if (!patient || !doctor) {
      throw new Error("Paciente ou médico não encontrado nesta clínica");
    }

    await db.insert(appointmentsTable).values({
      clinicId,
      patientId: patient.id,
      doctorId: doctor.id,
      date: new Date(data.date),
      appointmentPriceInCents: data.appointmentPriceInCents,
    });

    revalidatePath("/appointments");
  });
