"use client";

import { createColumnHelper } from "@tanstack/react-table";
import dayjs from "dayjs";

import { DataTableFeatures } from "@/components/ui/data-table-features";
import { formatCurrency } from "@/helpers/currency";

import AppointmentTableActions from "./table-actions";

interface Appointment {
  id: string;
  date: Date;
  appointmentPriceInCents: number;
  patientName: string;
  doctorName: string;
  doctorSpecialty: string;
}

const columnHelper = createColumnHelper<DataTableFeatures, Appointment>();

export const appointmentTableColumns = columnHelper.columns([
  columnHelper.accessor("patientName", {
    header: "Paciente",
  }),
  columnHelper.accessor("doctorName", {
    header: "Médico",
  }),
  columnHelper.accessor("date", {
    header: "Data e Hora",
    cell: ({ getValue }) =>
      dayjs(new Date(getValue())).format("DD/MM/YYYY HH:mm"),
  }),
  columnHelper.accessor("doctorSpecialty", {
    header: "Especialidade",
  }),
  columnHelper.accessor("appointmentPriceInCents", {
    header: "Valor",
    cell: ({ getValue }) => formatCurrency(getValue() / 100),
  }),
  columnHelper.accessor((row) => row.id, {
    header: "Ações",
    cell: ({ row }) => <AppointmentTableActions appointment={row.original} />,
  }),
]);
