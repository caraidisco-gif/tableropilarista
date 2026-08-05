import { useParams, Link } from "wouter";
import { useGetEvent, useGetEventPrintData, getGetEventQueryKey, getGetEventPrintDataQueryKey } from "@workspace/api-client-react";
import { ArrowLeft, Printer, GraduationCap } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function EventPrint() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const { data: event } = useGetEvent(id, {
    query: { queryKey: getGetEventQueryKey(id) },
  });
  const { data: printData, isLoading } = useGetEventPrintData(id, {
    query: { queryKey: getGetEventPrintDataQueryKey(id) },
  });

  return (
    <div className="max-w-5xl mx-auto" data-testid="page-event-print">
      {/* Toolbar — hidden on print */}
      <div className="no-print mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href={`/eventos/${id}`}>
            <a className="flex items-center gap-1 hover:text-primary transition-colors">
              <ArrowLeft size={15} /> Volver al evento
            </a>
          </Link>
        </div>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium hover:opacity-90 transition-all"
          style={{ backgroundColor: "#1E3A8A" }}
          data-testid="button-print"
        >
          <Printer size={16} /> Imprimir / Guardar PDF
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
        </div>
      ) : (
        <>
          {/* Certificate-style header — shows on print */}
          <div className="print-card mb-8 p-8 border-2 rounded-xl text-center no-print bg-card border-border shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">Módulo de Impresión</p>
            <h1 className="text-2xl font-bold mb-1" style={{ color: "#1E3A8A" }}>{printData?.eventTitle ?? event?.title}</h1>
            <p className="text-sm text-muted-foreground">Fecha: {printData?.eventDate ?? event?.eventDate}</p>
            <p className="text-sm text-muted-foreground mt-1">
              {printData?.roleCards?.length ?? 0} tarjeta(s) de rol para imprimir
            </p>
          </div>

          {/* Role Cards Grid */}
          {(printData?.roleCards?.length ?? 0) === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-20 text-muted-foreground no-print">
              <GraduationCap size={48} className="mb-3 opacity-20" />
              <p className="text-base font-medium">Sin roles estudiantiles asignados</p>
              <p className="text-sm mt-1">Agrega estudiantes al árbol de roles para generar tarjetas de impresión.</p>
            </div>
          ) : (
            <>
              <h2 className="text-base font-semibold text-foreground mb-4 no-print">Tarjetas de Rol</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {printData!.roleCards.map((card, i) => (
                  <div
                    key={i}
                    className="print-card border-2 rounded-xl overflow-hidden bg-white"
                    style={{ borderColor: "#1E3A8A" }}
                    data-testid={`role-card-${i}`}
                  >
                    {/* Card header */}
                    <div className="px-4 py-3 text-center" style={{ backgroundColor: "#1E3A8A" }}>
                      <p className="text-white text-xs font-semibold uppercase tracking-widest">
                        I.E. Nuestra Señora del Pilar
                      </p>
                    </div>
                    {/* Card body */}
                    <div className="p-4 text-center space-y-3">
                      <div
                        className="w-14 h-14 rounded-full mx-auto flex items-center justify-center text-white font-bold text-lg"
                        style={{ backgroundColor: "#2563EB" }}
                      >
                        {card.studentName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-sm" style={{ color: "#0F172A" }}>{card.studentName}</p>
                        <p className="text-xs text-muted-foreground">Grado {card.grade}</p>
                      </div>
                      <div
                        className="px-3 py-1.5 rounded-lg mx-auto inline-block"
                        style={{ backgroundColor: "#EFF6FF" }}
                      >
                        <p className="text-xs font-semibold" style={{ color: "#1E3A8A" }}>{card.role}</p>
                      </div>
                      <div className="pt-2 border-t border-border">
                        <p className="text-xs text-muted-foreground">{printData!.eventTitle}</p>
                        <p className="text-xs text-muted-foreground">{printData!.eventDate}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">Área: {card.teacherArea}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Participation Certificate section */}
              <div className="mt-10">
                <h2 className="text-base font-semibold text-foreground mb-4 no-print">Certificados de Participación</h2>
                <div className="space-y-4">
                  {printData!.roleCards.map((card, i) => (
                    <div
                      key={`cert-${i}`}
                      className="print-card border rounded-xl p-8 bg-white"
                      style={{ borderColor: "#E2E8F0" }}
                      data-testid={`certificate-${i}`}
                    >
                      <div className="text-center space-y-4">
                        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                          Institución Educativa Urbana Nuestra Señora del Pilar
                        </p>
                        <p className="text-2xl font-bold" style={{ color: "#1E3A8A" }}>Certificado de Participación</p>
                        <div className="h-px bg-border mx-auto max-w-xs" />
                        <div>
                          <p className="text-sm text-muted-foreground">Se certifica que</p>
                          <p className="text-xl font-bold text-foreground mt-1">{card.studentName}</p>
                          <p className="text-sm text-muted-foreground">Grado {card.grade}</p>
                        </div>
                        <p className="text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed">
                          participó activamente en el evento <span className="font-semibold text-foreground">{printData!.eventTitle}</span>{" "}
                          realizado el <span className="font-semibold text-foreground">{printData!.eventDate}</span>{" "}
                          desempeñando el rol de <span className="font-semibold text-foreground">{card.role}</span>.
                        </p>
                        <div className="grid grid-cols-2 gap-8 mt-8 pt-6 border-t border-border">
                          <div className="text-center">
                            <div className="h-px bg-border mb-2" />
                            <p className="text-xs text-muted-foreground">Coordinación Académica</p>
                          </div>
                          <div className="text-center">
                            <div className="h-px bg-border mb-2" />
                            <p className="text-xs text-muted-foreground">Rectoría</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
