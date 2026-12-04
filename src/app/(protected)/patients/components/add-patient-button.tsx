"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";

import UpsertPatientForm from "./upsert-patient-form";

const AddPatientButton = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger
        render={
          <Button>
            Adicionar pacientes <Plus />
          </Button>
        }
      />
      <UpsertPatientForm onSuccess={() => setIsDialogOpen(false)} />
    </Dialog>
  );
};

export default AddPatientButton;
