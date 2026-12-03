import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";

// Faixa discreta no topo do site avisando o recesso de fim de ano.
// Antes do recesso: "atendemos normalmente até 23/12". Durante: "estamos em recesso".
// Some sozinha em 04/01/2027 (horário de Brasília).
const INICIO_RECESSO = new Date("2026-12-24T00:00:00-03:00").getTime();
const FIM_DO_AVISO = new Date("2027-01-04T00:00:00-03:00").getTime();

export function RecessoTopBar() {
  const [estado, setEstado] = useState<"antes" | "durante" | null>(null);

  useEffect(() => {
    const agora = Date.now();
    if (agora >= FIM_DO_AVISO) return;
    setEstado(agora >= INICIO_RECESSO ? "durante" : "antes");
  }, []);

  if (!estado) return null;

  return (
    <div className="w-full bg-primary text-primary-foreground">
      <div className="container-custom flex items-center justify-center gap-2 py-1.5 text-center text-xs sm:text-sm">
        <CalendarDays className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
        <span>
          {estado === "antes" ? (
            <>
              <strong className="font-semibold">Recesso de fim de ano:</strong> atendemos normalmente até 23/12 e voltamos em 04/01.
            </>
          ) : (
            <>
              <strong className="font-semibold">Estamos em recesso de fim de ano.</strong> Voltamos em 04/01.
            </>
          )}
        </span>
      </div>
    </div>
  );
}