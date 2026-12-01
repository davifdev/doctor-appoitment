"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";

import UpsertDoctorForm from "./upsert-doctor-form";

const AddDoctorButton = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger
        render={
          <Button>
            Adicionar Médico <Plus />
          </Button>
        }
      />
      <UpsertDoctorForm onSuccess={() => setIsDialogOpen(false)} />
    </Dialog>
  );
};

export default AddDoctorButton;
