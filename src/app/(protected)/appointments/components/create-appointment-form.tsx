"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarIcon, Loader2Icon } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import { Controller, useForm } from "react-hook-form";
import { NumericFormat } from "react-number-format";
import { toast } from "sonner";
import { z } from "zod";

import { createAppointment } from "@/actions/create-appointment";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const formSchema = z.object({
  patientId: z.uuid("Selecione um paciente"),
  doctorId: z.uuid("Selecione um médico"),
  appointmentPrice: z.number().min(0, "O valor não pode ser negativo"),
  date: z.date("Selecione uma data"),
});

type FormSchema = z.infer<typeof formSchema>;

interface CreateAppointmentFormProps {
  patients: Array<{ id: string; name: string }>;
  doctors: Array<{
    id: string;
    name: string;
    appointmentPriceInCents: number;
  }>;
  onSuccess?: () => void;
}

const CreateAppointmentForm = ({
  patients,
  doctors,
  onSuccess,
}: CreateAppointmentFormProps) => {
  const form = useForm<FormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      patientId: "",
      doctorId: "",
      appointmentPrice: 0,
    },
  });

  const selectedPatientId = form.watch("patientId");
  const selectedDoctorId = form.watch("doctorId");
  const isAppointmentReady = Boolean(selectedPatientId && selectedDoctorId);

  const createAppointmentAction = useAction(createAppointment, {
    onSuccess: () => {
      toast.success("Agendamento criado com sucesso");
      form.reset();
      onSuccess?.();
    },
    onError: () => {
      toast.error("Erro ao criar agendamento");
    },
  });

  const onSubmit = (data: FormSchema) => {
    createAppointmentAction.execute({
      patientId: data.patientId,
      doctorId: data.doctorId,
      date: data.date.toISOString(),
      appointmentPriceInCents: Math.round(data.appointmentPrice * 100),
    });
  };

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Novo agendamento</DialogTitle>
        <DialogDescription>
          Preencha os dados para criar um agendamento
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <Controller
            name="patientId"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Paciente</FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    className="w-full"
                  >
                    <SelectValue placeholder="Selecione um paciente" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {patients.map((patient) => (
                        <SelectItem key={patient.id} value={patient.id}>
                          {patient.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="doctorId"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Médico</FieldLabel>
                <Select
                  value={field.value}
                  onValueChange={(doctorId) => {
                    field.onChange(doctorId);
                    const doctor = doctors.find((item) => item.id === doctorId);
                    form.setValue(
                      "appointmentPrice",
                      (doctor?.appointmentPriceInCents ?? 0) / 100,
                      { shouldValidate: true }
                    );
                  }}
                >
                  <SelectTrigger
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    className="w-full"
                  >
                    <SelectValue placeholder="Selecione um médico" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {doctors.map((doctor) => (
                        <SelectItem key={doctor.id} value={doctor.id}>
                          {doctor.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="appointmentPrice"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Valor da consulta</FieldLabel>
                <NumericFormat
                  id={field.name}
                  value={field.value}
                  onValueChange={(value) =>
                    field.onChange(value.floatValue ?? 0)
                  }
                  decimalScale={2}
                  fixedDecimalScale
                  decimalSeparator=","
                  allowNegative={false}
                  allowLeadingZeros={false}
                  thousandSeparator="."
                  customInput={Input}
                  prefix="R$ "
                  disabled={!selectedDoctorId}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="date"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Data</FieldLabel>
                <Popover>
                  <PopoverTrigger
                    render={
                      <Button
                        id={field.name}
                        type="button"
                        variant="outline"
                        disabled={!isAppointmentReady}
                        aria-invalid={fieldState.invalid}
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon />
                        {field.value
                          ? format(field.value, "PPP", { locale: ptBR })
                          : "Selecione uma data"}
                      </Button>
                    }
                  />
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      locale={ptBR}
                    />
                  </PopoverContent>
                </Popover>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Field>
            <FieldLabel htmlFor="appointment-time">Horário</FieldLabel>
            <Select disabled={!isAppointmentReady}>
              <SelectTrigger id="appointment-time" className="w-full">
                <SelectValue placeholder="Selecione um horário" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Manhã</SelectLabel>
                  <SelectItem value="05:00:00">05:00</SelectItem>
                  <SelectItem value="05:30:00">05:30</SelectItem>
                  <SelectItem value="06:00:00">06:00</SelectItem>
                  <SelectItem value="06:30:00">06:30</SelectItem>
                  <SelectItem value="07:00:00">07:00</SelectItem>
                  <SelectItem value="07:30:00">07:30</SelectItem>
                  <SelectItem value="08:00:00">08:00</SelectItem>
                  <SelectItem value="08:30:00">08:30</SelectItem>
                  <SelectItem value="09:00:00">09:00</SelectItem>
                  <SelectItem value="09:30:00">09:30</SelectItem>
                  <SelectItem value="10:00:00">10:00</SelectItem>
                  <SelectItem value="10:30:00">10:30</SelectItem>
                  <SelectItem value="11:00:00">11:00</SelectItem>
                  <SelectItem value="11:30:00">11:30</SelectItem>
                  <SelectItem value="12:00:00">12:00</SelectItem>
                  <SelectItem value="12:30:00">12:30</SelectItem>
                </SelectGroup>
                <SelectGroup>
                  <SelectLabel>Tarde</SelectLabel>
                  <SelectItem value="13:00:00">13:00</SelectItem>
                  <SelectItem value="13:30:00">13:30</SelectItem>
                  <SelectItem value="14:00:00">14:00</SelectItem>
                  <SelectItem value="14:30:00">14:30</SelectItem>
                  <SelectItem value="15:00:00">15:00</SelectItem>
                  <SelectItem value="15:30:00">15:30</SelectItem>
                  <SelectItem value="16:00:00">16:00</SelectItem>
                  <SelectItem value="16:30:00">16:30</SelectItem>
                  <SelectItem value="17:00:00">17:00</SelectItem>
                  <SelectItem value="17:30:00">17:30</SelectItem>
                  <SelectItem value="18:00:00">18:00</SelectItem>
                  <SelectItem value="18:30:00">18:30</SelectItem>
                </SelectGroup>
                <SelectGroup>
                  <SelectLabel>Noite</SelectLabel>
                  <SelectItem value="19:00:00">19:00</SelectItem>
                  <SelectItem value="19:30:00">19:30</SelectItem>
                  <SelectItem value="20:00:00">20:00</SelectItem>
                  <SelectItem value="20:30:00">20:30</SelectItem>
                  <SelectItem value="21:00:00">21:00</SelectItem>
                  <SelectItem value="21:30:00">21:30</SelectItem>
                  <SelectItem value="22:00:00">22:00</SelectItem>
                  <SelectItem value="22:30:00">22:30</SelectItem>
                  <SelectItem value="23:00:00">23:00</SelectItem>
                  <SelectItem value="23:30:00">23:30</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <DialogFooter>
            <Button type="submit" disabled={createAppointmentAction.isPending}>
              {createAppointmentAction.isPending
                ? "Salvando..."
                : "Criar agendamento"}
              {createAppointmentAction.isPending && (
                <Loader2Icon className="ml-2 h-4 w-4 animate-spin" />
              )}
            </Button>
          </DialogFooter>
        </FieldGroup>
      </form>
    </DialogContent>
  );
};

export default CreateAppointmentForm;
