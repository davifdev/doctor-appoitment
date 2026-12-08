"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";

import CreateAppointmentForm from "./create-appointment-form";

interface AddAppointmentButtonProps {
  patients: Array<{ id: string; name: string }>;
  doctors: Array<{
    id: string;
    name: string;
    appointmentPriceInCents: number;
    availableFromWeekDay: number;
    availableToWeekDay: number;
  }>;
}

const AddAppointmentButton = ({
  patients,
  doctors,
}: AddAppointmentButtonProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger
        render={
          <Button>
            Novo agendamento <Plus />
          </Button>
        }
      />
      <CreateAppointmentForm
        patients={patients}
        doctors={doctors}
        onSuccess={() => setIsDialogOpen(false)}
      />
    </Dialog>
  );
};

export default AddAppointmentButton;
