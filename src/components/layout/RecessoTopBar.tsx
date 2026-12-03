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
    <div className="w-full bg-red-100 text-red-700">
      <div className="container-custom flex items-center justify-center gap-2.5 py-2.5 text-center text-base leading-snug sm:py-3 sm:text-lg">
        <CalendarDays className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" aria-hidden="true" />
        <span>
          {estado === "antes" ? (
            <>
              Recesso de 24/12 a 03/01. <strong className="font-bold">Peça seu orçamento até 23/12!</strong>
            </>
          ) : (
            <>
              Estamos em recesso de fim de ano. <strong className="font-bold">Voltamos em 04/01.</strong>
            </>
          )}
        </span>
      </div>
    </div>
  );
}