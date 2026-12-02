"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { db } from "@/db";
import { doctorsTable } from "@/db/schema";
import { auth } from "@/lib/auth";
import { actionClient } from "@/lib/safe-action";

import { deleteDoctorSchema } from "./schema";

export const deleteDoctor = actionClient
  .schema(deleteDoctorSchema)
  .action(async ({ parsedInput: data }) => {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      throw new Error("Usuário não autenticado");
    }

    if (!session?.user.clinic?.id) {
      throw new Error("Clinic not found");
    }

    const doctor = await db.query.doctorsTable.findFirst({
      where: eq(doctorsTable.id, data.id),
    });

    if (!doctor) {
      throw new Error("Doctor not found");
    }

    if (doctor.clinicId !== session?.user?.clinic?.id) {
      throw new Error("Você não tem permissão para deletar este médico");
    }

    await db.delete(doctorsTable).where(eq(doctorsTable.id, data.id));
    revalidatePath("/doctors");
  });
