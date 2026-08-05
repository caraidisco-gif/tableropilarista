import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { useCreateEvent, useUpdateEvent, getListEventsQueryKey } from "@workspace/api-client-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

const schema = z.object({
  title: z.string().min(1, "Título requerido"),
  type: z.enum(["Académico", "Cultural", "Deportivo", "Social", "Administrativo"]),
  eventDate: z.string().min(1, "Fecha requerida"),
  prepDeadline: z.string().min(1, "Fecha límite requerida"),
  leaderTeacher: z.string().min(1, "Docente encargado requerido"),
  description: z.string().optional(),
  status: z.enum(["Pendiente", "En Proceso", "Completado", "Urgente"]).optional(),
  progressPercentage: z.number().min(0).max(100).optional(),
});

type FormValues = z.infer<typeof schema>;

interface EventModalProps {
  open: boolean;
  onClose: () => void;
  event?: {
    id: string;
    title: string;
    type: string;
    eventDate: string;
    prepDeadline: string;
    leaderTeacher: string;
    description?: string | null;
    status: string;
    progressPercentage: number;
  } | null;
}

export default function EventModal({ open, onClose, event }: EventModalProps) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      type: "Académico",
      eventDate: "",
      prepDeadline: "",
      leaderTeacher: "",
      description: "",
      status: "Pendiente",
      progressPercentage: 0,
    },
  });

  useEffect(() => {
    if (event) {
      form.reset({
        title: event.title,
        type: event.type as FormValues["type"],
        eventDate: event.eventDate,
        prepDeadline: event.prepDeadline,
        leaderTeacher: event.leaderTeacher,
        description: event.description ?? "",
        status: event.status as FormValues["status"],
        progressPercentage: event.progressPercentage,
      });
    } else {
      form.reset({
        title: "", type: "Académico", eventDate: "", prepDeadline: "",
        leaderTeacher: "", description: "", status: "Pendiente", progressPercentage: 0,
      });
    }
  }, [event, open]);

  async function onSubmit(values: FormValues) {
    try {
      if (event) {
        await updateEvent.mutateAsync({ id: event.id, data: values });
        toast({ title: "Evento actualizado" });
      } else {
        await createEvent.mutateAsync({ data: values });
        toast({ title: "Evento creado" });
      }
      qc.invalidateQueries({ queryKey: getListEventsQueryKey() });
      onClose();
    } catch {
      toast({ title: "Error al guardar", variant: "destructive" });
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-lg animate-in fade-in slide-in-from-bottom-3 duration-300">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-foreground">
            {event ? "Editar Evento" : "Nuevo Evento"}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="title" render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre del Evento</FormLabel>
                <FormControl><Input {...field} data-testid="input-event-title" placeholder="Día de las Matemáticas" /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="type" render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger data-testid="select-event-type"><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      {["Académico","Cultural","Deportivo","Social","Administrativo"].map(t => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="status" render={({ field }) => (
                <FormItem>
                  <FormLabel>Estado</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger data-testid="select-event-status"><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      {["Pendiente","En Proceso","Completado","Urgente"].map(s => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="eventDate" render={({ field }) => (
                <FormItem>
                  <FormLabel>Fecha del Evento</FormLabel>
                  <FormControl><Input type="date" {...field} data-testid="input-event-date" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="prepDeadline" render={({ field }) => (
                <FormItem>
                  <FormLabel>Fecha Límite Prep.</FormLabel>
                  <FormControl><Input type="date" {...field} data-testid="input-prep-deadline" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
            <FormField control={form.control} name="leaderTeacher" render={({ field }) => (
              <FormItem>
                <FormLabel>Docente Encargado</FormLabel>
                <FormControl><Input {...field} data-testid="input-leader-teacher" placeholder="Prof. Apellido" /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="progressPercentage" render={({ field }) => (
              <FormItem>
                <FormLabel>Porcentaje de Avance ({field.value}%)</FormLabel>
                <FormControl>
                  <input type="range" min={0} max={100} className="w-full accent-primary"
                    value={field.value} onChange={e => field.onChange(Number(e.target.value))}
                    data-testid="input-progress" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="description" render={({ field }) => (
              <FormItem>
                <FormLabel>Descripción</FormLabel>
                <FormControl><Textarea {...field} data-testid="input-description" rows={2} placeholder="Descripción breve del evento..." /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={onClose} data-testid="button-cancel">Cancelar</Button>
              <Button type="submit" disabled={createEvent.isPending || updateEvent.isPending}
                className="bg-primary text-white" data-testid="button-save">
                {createEvent.isPending || updateEvent.isPending ? "Guardando..." : "Guardar"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
