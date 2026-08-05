import { useState } from "react";
import { Link } from "wouter";
import { useListEvents, useGetEventsSummary, useListAnnouncements, useMarkAnnouncementRead, getListAnnouncementsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Calendar, TrendingUp, AlertCircle, CheckCircle2, Clock, ChevronRight, Plus, Bell } from "lucide-react";
import StatusBadge from "@/components/events/StatusBadge";
import TypeBadge from "@/components/events/TypeBadge";
import ProgressBar from "@/components/events/ProgressBar";
import EventModal from "@/components/events/EventModal";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const [modalOpen, setModalOpen] = useState(false);
  const { data: events, isLoading: eventsLoading } = useListEvents();
  const { data: summary, isLoading: summaryLoading } = useGetEventsSummary();
  const { data: announcements, isLoading: annLoading } = useListAnnouncements();
  const qc = useQueryClient();
  const markRead = useMarkAnnouncementRead();

  const activeEvents = events?.filter(e => e.status !== "Completado") ?? [];
  const urgentEvents = events?.filter(e => e.status === "Urgente") ?? [];
  const unreadAnn = announcements?.filter(a => !a.readBy.includes("usr_01")) ?? [];

  function handleMarkRead(id: string) {
    markRead.mutate({ id }, {
      onSuccess: () => qc.invalidateQueries({ queryKey: getListAnnouncementsQueryKey() }),
    });
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6" data-testid="page-dashboard">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#1E3A8A" }}>Tablero Institucional</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {new Date().toLocaleDateString("es-CO", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium transition-all duration-200 hover:opacity-90 shadow-sm"
          style={{ backgroundColor: "#1E3A8A" }}
          data-testid="button-new-event"
        >
          <Plus size={16} /> Nuevo Evento
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {summaryLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)
        ) : (
          <>
            <StatCard label="Eventos Totales" value={summary?.total ?? 0} icon={<Calendar size={20} />} color="#2563EB" />
            <StatCard label="Próximos" value={summary?.upcomingCount ?? 0} icon={<Clock size={20} />} color="#D97706" />
            <StatCard label="Completados" value={summary?.byStatus?.["Completado"] ?? 0} icon={<CheckCircle2 size={20} />} color="#059669" />
            <StatCard label="Avance Promedio" value={`${Math.round(summary?.avgProgress ?? 0)}%`} icon={<TrendingUp size={20} />} color="#1E3A8A" />
          </>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Active Events */}
        <div className="md:col-span-2 bg-card rounded-xl border border-border shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-foreground">Eventos Activos</h2>
            <Link href="/eventos">
              <a className="text-xs text-primary font-medium flex items-center gap-1 hover:gap-2 transition-all">
                Ver todos <ChevronRight size={14} />
              </a>
            </Link>
          </div>
          <div className="space-y-3">
            {eventsLoading ? (
              Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)
            ) : activeEvents.length === 0 ? (
              <EmptyState icon={<Calendar size={32} />} text="No hay eventos activos" />
            ) : (
              activeEvents.slice(0, 5).map(event => (
                <Link key={event.id} href={`/eventos/${event.id}`}>
                  <a className="block p-4 rounded-xl border border-border hover:border-primary/30 hover:bg-muted/30 transition-all duration-200 group" data-testid={`event-card-${event.id}`}>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-foreground group-hover:text-primary transition-colors truncate">{event.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{event.leaderTeacher} · {event.eventDate}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <TypeBadge type={event.type} />
                        <StatusBadge status={event.status} />
                      </div>
                    </div>
                    <ProgressBar value={event.progressPercentage} />
                  </a>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Alerts Panel */}
        <div className="space-y-4">
          {/* Urgent */}
          {urgentEvents.length > 0 && (
            <div className="bg-card rounded-xl border border-red-100 shadow-sm p-4">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle size={16} className="text-red-500" />
                <h3 className="text-sm font-semibold text-red-700">Requieren Atención</h3>
              </div>
              <div className="space-y-2">
                {urgentEvents.map(e => (
                  <Link key={e.id} href={`/eventos/${e.id}`}>
                    <a className="block text-sm text-red-700 hover:text-red-900 font-medium truncate" data-testid={`urgent-event-${e.id}`}>
                      {e.title}
                    </a>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Announcements */}
          <div className="bg-card rounded-xl border border-border shadow-sm p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Bell size={16} className="text-primary" />
                <h3 className="text-sm font-semibold text-foreground">Comunicados</h3>
                {unreadAnn.length > 0 && (
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold text-white" style={{ backgroundColor: "#DC2626" }}>
                    {unreadAnn.length}
                  </span>
                )}
              </div>
              <Link href="/comunicados">
                <a className="text-xs text-primary hover:underline">Ver todos</a>
              </Link>
            </div>
            {annLoading ? (
              <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10" />)}</div>
            ) : (announcements ?? []).length === 0 ? (
              <EmptyState icon={<Bell size={24} />} text="Sin comunicados" small />
            ) : (
              <div className="space-y-2">
                {(announcements ?? []).slice(0, 4).map(ann => {
                  const isUnread = !ann.readBy.includes("usr_01");
                  return (
                    <button
                      key={ann.id}
                      onClick={() => isUnread && handleMarkRead(ann.id)}
                      className="w-full text-left p-2.5 rounded-lg hover:bg-muted/50 transition-colors"
                      data-testid={`ann-${ann.id}`}
                    >
                      <div className="flex items-start gap-2">
                        {isUnread && <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />}
                        <div className="flex-1 min-w-0">
                          <p className={`text-xs font-medium truncate ${isUnread ? "text-foreground" : "text-muted-foreground"}`}>{ann.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{ann.author} · {ann.date}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <EventModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}

function StatCard({ label, value, icon, color }: { label: string; value: number | string; icon: React.ReactNode; color: string }) {
  return (
    <div className="bg-card rounded-xl border border-border shadow-sm p-4" data-testid={`stat-${label}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</span>
        <div className="p-1.5 rounded-lg" style={{ backgroundColor: `${color}18` }}>
          <span style={{ color }}>{icon}</span>
        </div>
      </div>
      <p className="text-2xl font-bold" style={{ color }}>{value}</p>
    </div>
  );
}

function EmptyState({ icon, text, small = false }: { icon: React.ReactNode; text: string; small?: boolean }) {
  return (
    <div className={`flex flex-col items-center justify-center text-center text-muted-foreground ${small ? "py-4" : "py-8"}`}>
      <div className={`mb-2 opacity-30 ${small ? "scale-75" : ""}`}>{icon}</div>
      <p className="text-sm">{text}</p>
    </div>
  );
}
