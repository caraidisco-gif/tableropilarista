import { useState, useEffect } from "react";
import { Link, useParams } from "wouter";
import {
  useGetEvent,
  useGetRolesTree,
  useUpdateRolesTree,
  getGetEventQueryKey,
  getGetRolesTreeQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Printer, Save, Pencil } from "lucide-react";
import StatusBadge from "@/components/events/StatusBadge";
import TypeBadge from "@/components/events/TypeBadge";
import ProgressBar from "@/components/events/ProgressBar";
import RolesTree, { RoleNode } from "@/components/events/RolesTree";
import EventModal from "@/components/events/EventModal";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

export default function EventDetail() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const qc = useQueryClient();
  const { toast } = useToast();
  const [editModal, setEditModal] = useState(false);
  const [rolesTree, setRolesTree] = useState<RoleNode | null>(null);
  const [treeDirty, setTreeDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const { data: event, isLoading: eventLoading } = useGetEvent(id, {
    query: { queryKey: getGetEventQueryKey(id) },
  });
  const { data: tree, isLoading: treeLoading } = useGetRolesTree(id, {
    query: { queryKey: getGetRolesTreeQueryKey(id) },
  });
  const updateRolesTree = useUpdateRolesTree();

  // Initialize tree from API when it first loads
  useEffect(() => {
    if (tree && !treeDirty) {
      setRolesTree(tree as unknown as RoleNode);
    }
  }, [tree, treeDirty]);

  const displayTree = rolesTree ?? (tree as unknown as RoleNode | null);

  function handleTreeChange(updated: RoleNode) {
    setRolesTree(updated);
    setTreeDirty(true);
  }

  async function handleSaveTree() {
    if (!displayTree) return;
    setSaving(true);
    try {
      await updateRolesTree.mutateAsync({ id, data: { rolesTree: displayTree } });
      qc.invalidateQueries({ queryKey: getGetRolesTreeQueryKey(id) });
      qc.invalidateQueries({ queryKey: getGetEventQueryKey(id) });
      setTreeDirty(false);
      toast({ title: "Árbol de roles guardado" });
    } catch {
      toast({ title: "Error al guardar", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  if (eventLoading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-36 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-20">
        <p className="text-2xl font-bold text-foreground mb-2">Evento no encontrado</p>
        <Link href="/eventos"><a className="text-primary text-sm hover:underline">Volver a eventos</a></Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6" data-testid="page-event-detail">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/eventos">
          <a className="flex items-center gap-1 hover:text-primary transition-colors">
            <ArrowLeft size={15} /> Eventos
          </a>
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium truncate">{event.title}</span>
      </div>

      {/* Event header card */}
      <div className="bg-card border border-border rounded-xl shadow-sm p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <TypeBadge type={event.type} />
              <StatusBadge status={event.status} />
            </div>
            <h1 className="text-2xl font-bold text-foreground">{event.title}</h1>
            {event.description && (
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{event.description}</p>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4">
              <InfoItem label="Docente Encargado" value={event.leaderTeacher} />
              <InfoItem label="Fecha del Evento" value={event.eventDate} />
              <InfoItem label="Fecha Límite Prep." value={event.prepDeadline} />
            </div>
            <div className="mt-4 max-w-sm">
              <ProgressBar value={event.progressPercentage} />
            </div>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <button
              onClick={() => setEditModal(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted/50 transition-colors"
              data-testid="button-edit-event"
            >
              <Pencil size={14} /> Editar
            </button>
            <Link href={`/eventos/${id}/imprimir`}>
              <a
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-white text-sm font-medium transition-all hover:opacity-90"
                style={{ backgroundColor: "#1E3A8A" }}
                data-testid="link-print"
              >
                <Printer size={14} /> Imprimir
              </a>
            </Link>
          </div>
        </div>
      </div>

      {/* Roles Tree */}
      <div className="bg-card border border-border rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-semibold text-foreground">Diagrama de Roles</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Asignación de docentes y estudiantes colaboradores</p>
          </div>
          {treeDirty && (
            <button
              onClick={handleSaveTree}
              disabled={saving}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-white text-sm font-medium transition-all hover:opacity-90"
              style={{ backgroundColor: "#059669" }}
              data-testid="button-save-tree"
            >
              <Save size={14} /> {saving ? "Guardando..." : "Guardar cambios"}
            </button>
          )}
        </div>

        {treeLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 rounded-xl" />
            <Skeleton className="ml-6 h-14 rounded-xl" />
            <Skeleton className="ml-6 h-14 rounded-xl" />
          </div>
        ) : displayTree ? (
          <RolesTree node={displayTree} onChange={handleTreeChange} />
        ) : (
          <div className="flex flex-col items-center justify-center text-center py-12 text-muted-foreground">
            <p className="text-sm">No hay árbol de roles configurado todavía.</p>
            <p className="text-xs mt-1">Usa los controles del árbol para agregar áreas y estudiantes.</p>
          </div>
        )}
      </div>

      <EventModal
        open={editModal}
        onClose={() => {
          setEditModal(false);
          qc.invalidateQueries({ queryKey: getGetEventQueryKey(id) });
        }}
        event={event}
      />
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">{label}</p>
      <p className="text-sm font-semibold text-foreground mt-0.5">{value}</p>
    </div>
  );
}
