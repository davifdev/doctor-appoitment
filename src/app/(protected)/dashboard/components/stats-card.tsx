"use client";

import {
  CalendarDays,
  CircleDollarSign,
  Stethoscope,
  UsersRound,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type StatsCardProps = {
  totalRevenue: number;
  totalAppointments: number;
  totalPatients: number;
  totalDoctors: number;
};

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("pt-BR");

export function StatsCard({
  totalRevenue,
  totalAppointments,
  totalPatients,
  totalDoctors,
}: StatsCardProps) {
  const stats = [
    {
      label: "Faturamento",
      value: currencyFormatter.format(totalRevenue),
      Icon: CircleDollarSign,
    },
    {
      label: "Agendamentos",
      value: numberFormatter.format(totalAppointments),
      Icon: CalendarDays,
    },
    {
      label: "Pacientes",
      value: numberFormatter.format(totalPatients),
      Icon: UsersRound,
    },
    {
      label: "Médicos",
      value: numberFormatter.format(totalDoctors),
      Icon: Stethoscope,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map(({ label, value, Icon }) => (
        <article key={label} className="min-h-24">
          <Card className="border-border bg-card h-full min-h-24 justify-center gap-2 rounded-lg border py-3 shadow-[0_1px_2px_0_rgb(15_23_42/0.02)] ring-0">
            <CardHeader className="flex flex-row items-center gap-2">
              <span className="bg-primary/5 text-primary flex size-7 shrink-0 items-center justify-center rounded-full">
                <Icon aria-hidden="true" className="size-4" strokeWidth={1.8} />
              </span>
              <CardTitle
                role="heading"
                aria-level={2}
                className="text-muted-foreground text-sm leading-5 font-normal"
              >
                {label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground text-xl leading-7 font-semibold tracking-tight">
                {value}
              </p>
            </CardContent>
          </Card>
        </article>
      ))}
    </div>
  );
}
