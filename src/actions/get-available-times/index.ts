"use server";

import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";

import { db } from "@/db";
import { appointmentsTable, doctorsTable } from "@/db/schema";
import { generateTimeSlots } from "@/helpers/time";
import { auth } from "@/lib/auth";
import { actionClient } from "@/lib/safe-action";

import { getAvailableTimeSchema } from "./schema";

dayjs.extend(utc);
dayjs.extend(timezone);

export const getAvailableTimes = actionClient
  .schema(getAvailableTimeSchema)
  .action(async ({ parsedInput: data }) => {
    console.log(data);
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      throw new Error("Unauthorized");
    }

    if (!session.user.clinic) {
      throw new Error("Clinic not found");
    }

    const doctor = await db.query.doctorsTable.findFirst({
      where: eq(doctorsTable.id, data.doctorId),
    });

    if (!doctor) {
      throw new Error("Doctor not found");
    }

    const selectDayOfWeek = dayjs(data.date).day();
    const doctorIsAvailable =
      selectDayOfWeek >= doctor.availableFromWeekDay &&
      selectDayOfWeek <= doctor.availableToWeekDay;
    if (!doctorIsAvailable) {
      return [];
    }

    const appointments = await db.query.appointmentsTable.findMany({
      where: eq(appointmentsTable.doctorId, data.doctorId),
    });
    const appointmentsOnSelectDate = appointments
      .filter((appointment) => {
        return dayjs(appointment.date).isSame(data.date, "day");
      })
      .map((appointment) => dayjs(appointment.date).format("HH:mm:ss"));
    const timeSlots = generateTimeSlots();
    const doctorsAvailableFrom = dayjs()
      .utc()
      .set("hour", Number(doctor.availableFromTime.split(":")[0]))
      .set("minute", Number(doctor.availableFromTime.split(":")[1]))
      .set("second", 0)
      .local();
    const doctorsAvailableTo = dayjs()
      .utc()
      .set("hour", Number(doctor.availableToTime.split(":")[0]))
      .set("minute", Number(doctor.availableToTime.split(":")[1]))
      .set("second", 0)
      .local();

    const doctorsTimeSlots = timeSlots.filter((time) => {
      const date = dayjs()
        .utc()
        .set("hour", Number(time.split(":")[0]))
        .set("minute", Number(time.split(":")[1]))
        .set("second", 0);
      return (
        date.format("HH:mm:ss") >= doctorsAvailableFrom.format("HH:mm:ss") &&
        date.format("HH:mm:ss") <= doctorsAvailableTo.format("HH:mm:ss")
      );
    });

    console.log(doctorsTimeSlots);
    return doctorsTimeSlots.map((time) => {
      return {
        value: time,
        available: !appointmentsOnSelectDate.includes(time),
      };
    });
  });
