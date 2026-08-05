interface StatusBadgeProps {
  status: string;
  className?: string;
}

const statusConfig: Record<string, { label: string; bg: string; text: string }> = {
  Completado:  { label: "COMPLETADO",  bg: "#ECFDF5", text: "#059669" },
  "En Proceso":{ label: "EN PROCESO", bg: "#FFFBEB", text: "#D97706" },
  Urgente:     { label: "URGENTE",     bg: "#FEF2F2", text: "#DC2626" },
  Pendiente:   { label: "PENDIENTE",   bg: "#F1F5F9", text: "#64748B" },
  URGENTE:     { label: "URGENTE",     bg: "#FEF2F2", text: "#DC2626" },
  INFORMATIVO: { label: "INFORMATIVO", bg: "#EFF6FF", text: "#2563EB" },
  RECORDATORIO:{ label: "RECORDATORIO",bg: "#FFFBEB", text: "#D97706" },
};

export default function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const cfg = statusConfig[status] ?? { label: status.toUpperCase(), bg: "#F1F5F9", text: "#64748B" };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide ${className}`}
      style={{ backgroundColor: cfg.bg, color: cfg.text }}
      data-testid={`badge-status-${status}`}
    >
      {cfg.label}
    </span>
  );
}
