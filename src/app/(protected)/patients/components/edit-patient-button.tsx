"use client";

import { EditIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";

import UpsertPatientForm from "./upsert-patient-form";

const EditPatientButton = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger
        render={
          <Button variant="ghost" className="w-full justify-start">
            <EditIcon /> Editar
          </Button>
        }
      />

      <UpsertPatientForm onSuccess={() => setIsDialogOpen(false)} />
    </Dialog>
  );
};

export default EditPatientButton;
