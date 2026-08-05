import { useState } from "react";
import { Link } from "wouter";
import { useListEvents, useDeleteEvent, getListEventsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Trash2, Pencil, ChevronRight, CalendarDays } from "lucide-react";
import StatusBadge from "@/components/events/StatusBadge";
import TypeBadge from "@/components/events/TypeBadge";
import ProgressBar from "@/components/events/ProgressBar";
import EventModal from "@/components/events/EventModal";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

export default function Events() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any | null>(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: events, isLoading } = useListEvents();
  const deleteEvent = useDeleteEvent();

  const filtered = (events ?? []).filter(e => {
    const matchSearch = e.title.toLowerCase().includes(search.toLowerCase()) || e.leaderTeacher.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || e.status === filterStatus;
    const matchType = filterType === "all" || e.type === filterType;
    return matchSearch && matchStatus && matchType;
  });

  function handleDelete(id: string, title: string) {
    if (!confirm(`¿Eliminar el evento "${title}"?`)) return;
    deleteEvent.mutate({ id }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListEventsQueryKey() });
        toast({ title: "Evento eliminado" });
      },
    });
  }

  function handleEdit(event: any) {
    setEditingEvent(event);
    setModalOpen(true);
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6" data-testid="page-events">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#1E3A8A" }}>Eventos Institucionales</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{events?.length ?? 0} eventos registrados</p>
        </div>
        <button
          onClick={() => { setEditingEvent(null); setModalOpen(true); }}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium transition-all hover:opacity-90 shadow-sm"
          style={{ backgroundColor: "#1E3A8A" }}
          data-testid="button-new-event"
        >
          <Plus size={16} /> Nuevo Evento
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nombre o docente..."
            className="pl-9"
            data-testid="input-search"
          />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-full sm:w-44" data-testid="filter-status">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los estados</SelectItem>
            {["Pendiente", "En Proceso", "Completado", "Urgente"].map(s => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-full sm:w-44" data-testid="filter-type">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los tipos</SelectItem>
            {["Académico", "Cultural", "Deportivo", "Social", "Administrativo"].map(t => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-20 text-muted-foreground">
          <CalendarDays size={48} className="mb-3 opacity-20" />
          <p className="text-base font-medium">No hay eventos</p>
          <p className="text-sm mt-1">
            {search || filterStatus !== "all" || filterType !== "all"
              ? "Intenta con otros filtros"
              : "Crea el primer evento institucional"}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(event => (
            <div
              key={event.id}
              className="bg-card border border-border rounded-xl p-5 shadow-sm hover:border-primary/20 transition-all duration-200 group"
              data-testid={`event-row-${event.id}`}
            >
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <TypeBadge type={event.type} />
                    <StatusBadge status={event.status} />
                  </div>
                  <h3 className="font-semibold text-foreground text-base mt-1 group-hover:text-primary transition-colors">
                    {event.title}
                  </h3>
                  <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground flex-wrap">
                    <span>Encargado: <span className="text-foreground font-medium">{event.leaderTeacher}</span></span>
                    <span>Evento: <span className="text-foreground">{event.eventDate}</span></span>
                    <span>Límite: <span className="text-foreground">{event.prepDeadline}</span></span>
                  </div>
                  {event.description && (
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-1">{event.description}</p>
                  )}
                  <div className="mt-3 max-w-sm">
                    <ProgressBar value={event.progressPercentage} />
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                  <button
                    onClick={() => handleEdit(event)}
                    className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/5 transition-colors"
                    data-testid={`button-edit-${event.id}`}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => handleDelete(event.id, event.title)}
                    className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition-colors"
                    data-testid={`button-delete-${event.id}`}
                  >
                    <Trash2 size={15} />
                  </button>
                  <Link href={`/eventos/${event.id}`}>
                    <a className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/5 transition-colors" data-testid={`link-detail-${event.id}`}>
                      <ChevronRight size={15} />
                    </a>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <EventModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditingEvent(null); }}
        event={editingEvent}
      />
    </div>
  );
}
