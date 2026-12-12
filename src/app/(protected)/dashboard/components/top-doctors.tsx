"use client";

import { Stethoscope } from "lucide-react";
import { useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export type Doctor = {
  id: string;
  name: string;
  avatarImageUrl: string | null;
  specialty: string;
  appointments: number;
};

type DoctorsCardProps = {
  doctors: Doctor[];
};

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function TopDoctorsCard({ doctors }: DoctorsCardProps) {
  const [showAll, setShowAll] = useState(false);
  const visibleDoctors = showAll ? doctors : doctors.slice(0, 4);
  const canExpand = doctors.length > 4;

  return (
    <Card className="bg-card ring-border/70 w-full gap-0 overflow-hidden rounded-2xl border-0 py-0 shadow-sm ring-1">
      <CardHeader className="flex flex-row items-center justify-between gap-3 border-b px-5 py-4">
        <CardTitle className="text-foreground flex items-center gap-2.5 text-sm font-semibold">
          <Stethoscope aria-hidden="true" className="text-primary size-4" />
          Médicos
        </CardTitle>
        {canExpand && (
          <CardAction className="self-center justify-self-auto">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground h-8 text-xs font-normal"
              aria-expanded={showAll}
              onClick={() => setShowAll((current) => !current)}
            >
              {showAll ? "Mostrar menos" : "Ver todos"}
            </Button>
          </CardAction>
        )}
      </CardHeader>

      <CardContent className="p-0">
        {doctors.length > 0 ? (
          <ul className="flex flex-col px-5 py-1" aria-label="Lista de médicos">
            {visibleDoctors.map((doctor, index) => (
              <li key={doctor.id} className="flex flex-col">
                <div className="flex min-h-17 items-center gap-3">
                  <Avatar className="bg-muted size-11">
                    {doctor.avatarImageUrl && (
                      <AvatarImage
                        src={doctor.avatarImageUrl}
                        alt={doctor.name}
                      />
                    )}
                    <AvatarFallback className="text-foreground/70 text-xs font-medium">
                      {getInitials(doctor.name)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 flex-1">
                    <p className="text-foreground truncate text-[13px] leading-5 font-medium">
                      {doctor.name}
                    </p>
                    <p className="text-muted-foreground truncate text-xs leading-5">
                      {doctor.specialty}
                    </p>
                  </div>

                  <span className="text-primary shrink-0 text-xs font-medium tabular-nums">
                    {doctor.appointments} agend.
                  </span>
                </div>
                {index < visibleDoctors.length - 1 && (
                  <Separator className="ml-14 w-auto" />
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground px-5 py-8 text-center text-sm">
            Nenhum médico cadastrado.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
