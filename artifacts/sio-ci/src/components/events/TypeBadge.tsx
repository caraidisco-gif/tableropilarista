const typeConfig: Record<string, { bg: string; text: string }> = {
  Académico:      { bg: "#EFF6FF", text: "#1D4ED8" },
  Cultural:       { bg: "#FDF4FF", text: "#9333EA" },
  Deportivo:      { bg: "#F0FDF4", text: "#16A34A" },
  Social:         { bg: "#FFF7ED", text: "#EA580C" },
  Administrativo: { bg: "#F8FAFC", text: "#64748B" },
};

export default function TypeBadge({ type }: { type: string }) {
  const cfg = typeConfig[type] ?? { bg: "#F1F5F9", text: "#64748B" };
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium"
      style={{ backgroundColor: cfg.bg, color: cfg.text }}
    >
      {type}
    </span>
  );
}
