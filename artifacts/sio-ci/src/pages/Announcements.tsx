import { useState } from "react";
import {
  useListAnnouncements,
  useCreateAnnouncement,
  useDeleteAnnouncement,
  useMarkAnnouncementRead,
  getListAnnouncementsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Megaphone, Trash2, Check } from "lucide-react";
import StatusBadge from "@/components/events/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";

interface AnnForm {
  title: string;
  content: string;
  category: "URGENTE" | "INFORMATIVO" | "RECORDATORIO";
  author: string;
}

export default function Announcements() {
  const [modalOpen, setModalOpen] = useState(false);
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: announcements, isLoading } = useListAnnouncements();
  const createAnn = useCreateAnnouncement();
  const deleteAnn = useDeleteAnnouncement();
  const markRead = useMarkAnnouncementRead();
  const { register, handleSubmit, reset, setValue, watch } = useForm<AnnForm>({
    defaultValues: { title: "", content: "", category: "INFORMATIVO", author: "Prof. Erika Villafañe" },
  });
  const category = watch("category");

  async function onSubmit(data: AnnForm) {
    try {
      await createAnn.mutateAsync({ data: { ...data, date: new Date().toISOString().slice(0, 10) } });
      qc.invalidateQueries({ queryKey: getListAnnouncementsQueryKey() });
      toast({ title: "Comunicado publicado" });
      reset();
      setModalOpen(false);
    } catch {
      toast({ title: "Error al publicar", variant: "destructive" });
    }
  }

  function handleDelete(id: string) {
    if (!confirm("¿Eliminar este comunicado?")) return;
    deleteAnn.mutate({ id }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListAnnouncementsQueryKey() });
        toast({ title: "Comunicado eliminado" });
      },
    });
  }

  function handleMarkRead(id: string) {
    markRead.mutate({ id }, {
      onSuccess: () => qc.invalidateQueries({ queryKey: getListAnnouncementsQueryKey() }),
    });
  }

  const sorted = [...(announcements ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6" data-testid="page-announcements">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#1E3A8A" }}>Comunicados Institucionales</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Anuncios y notificaciones para la planta docente</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium transition-all hover:opacity-90 shadow-sm"
          style={{ backgroundColor: "#1E3A8A" }}
          data-testid="button-new-announcement"
        >
          <Plus size={16} /> Nuevo Comunicado
        </button>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : sorted.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-20 text-muted-foreground">
          <Megaphone size={48} className="mb-3 opacity-20" />
          <p className="text-base font-medium">No hay comunicados</p>
          <p className="text-sm mt-1">Publica el primer comunicado institucional</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map(ann => {
            const isUnread = !ann.readBy.includes("usr_01");
            return (
              <div
                key={ann.id}
                className={`bg-card border rounded-xl p-5 shadow-sm transition-all duration-200 ${isUnread ? "border-primary/30" : "border-border"}`}
                data-testid={`announcement-${ann.id}`}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <StatusBadge status={ann.category} />
                      {isUnread && (
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: "#2563EB" }} />
                      )}
                    </div>
                    <h3 className={`font-semibold text-base ${isUnread ? "text-foreground" : "text-muted-foreground"}`}>
                      {ann.title}
                    </h3>
                    {ann.content && (
                      <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{ann.content}</p>
                    )}
                    <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                      <span>Autor: <span className="font-medium text-foreground">{ann.author}</span></span>
                      <span>{ann.date}</span>
                      <span>{ann.readBy.length} leído(s)</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 flex-shrink-0">
                    {isUnread && (
                      <button
                        onClick={() => handleMarkRead(ann.id)}
                        className="p-2 rounded-lg text-muted-foreground hover:text-green-600 hover:bg-green-50 transition-colors"
                        title="Marcar como leído"
                        data-testid={`button-read-${ann.id}`}
                      >
                        <Check size={15} />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(ann.id)}
                      className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition-colors"
                      data-testid={`button-delete-ann-${ann.id}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Modal */}
      <Dialog open={modalOpen} onOpenChange={v => !v && setModalOpen(false)}>
        <DialogContent className="sm:max-w-lg animate-in fade-in slide-in-from-bottom-3 duration-300">
          <DialogHeader>
            <DialogTitle>Nuevo Comunicado</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Título</label>
              <Input {...register("title", { required: true })} placeholder="Asunto del comunicado" data-testid="input-ann-title" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Categoría</label>
              <Select value={category} onValueChange={v => setValue("category", v as AnnForm["category"])}>
                <SelectTrigger data-testid="select-ann-category"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="URGENTE">URGENTE</SelectItem>
                  <SelectItem value="INFORMATIVO">INFORMATIVO</SelectItem>
                  <SelectItem value="RECORDATORIO">RECORDATORIO</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Autor</label>
              <Input {...register("author")} data-testid="input-ann-author" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Contenido</label>
              <Textarea {...register("content")} rows={4} placeholder="Redacte el comunicado aquí..." data-testid="input-ann-content" />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancelar</Button>
              <Button type="submit" className="bg-primary text-white" disabled={createAnn.isPending}>
                {createAnn.isPending ? "Publicando..." : "Publicar"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
