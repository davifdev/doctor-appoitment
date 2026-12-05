"use client";

import { createColumnHelper } from "@tanstack/react-table";

import { DataTableFeatures } from "@/components/ui/data-table-features";
import { patientsTable } from "@/db/schema";

import PatientTableActions from "./table-actions";

type Patient = typeof patientsTable.$inferSelect;

const columnHelper = createColumnHelper<DataTableFeatures, Patient>();

export const patientTableColumns = columnHelper.columns([
  columnHelper.accessor("name", {
    header: "Nome",
  }),
  columnHelper.accessor("email", {
    header: "Email",
  }),
  columnHelper.accessor("phoneNumber", {
    header: "Telefone",
    cell: ({ row }) => {
      const phoneNumber = row.original.phoneNumber;
      if (!phoneNumber) return "";

      const formatted = phoneNumber.replace(
        /(\d{2})(\d{5})(\d{4})/,
        "($1) $2-$3"
      );
      return formatted;
    },
  }),
  columnHelper.accessor("sex", {
    header: "Sexo",
    cell: ({ row }) => {
      return row.original.sex === "male" ? "Masculino" : "Feminino";
    },
  }),
  columnHelper.accessor((row) => row.id, {
    header: "Ações",
    cell: ({ row }) => {
      return <PatientTableActions patient={row.original} />;
    },
  }),
]);
