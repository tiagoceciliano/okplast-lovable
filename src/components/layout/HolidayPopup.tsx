import { useEffect, useState } from "react";
import { CalendarDays, X } from "lucide-react";

// Aviso de recesso de fim de ano.
// Antes do recesso mostra "Em breve"; durante, "Estamos em recesso".
// Aparece no máximo uma vez por dia para cada visitante (dia de Brasília).
// Some sozinho no dia da volta.
const INICIO_RECESSO = new Date("2026-12-24T00:00:00-03:00");
const FIM_DO_AVISO = new Date("2027-01-04T00:00:00-03:00");
const PERIODO = "24/12 a 03/01";
const ULTIMO_DIA = "23/12 (quarta)";
const VOLTA = "04/01 (segunda)";

const STORAGE_KEY = "okplast-recesso-2026-visto-em";

function hojeBrasilia() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

export function HolidayPopup() {
  const [open, setOpen] = useState(false);
  const [emRecesso, setEmRecesso] = useState(false);

  useEffect(() => {
    const agora = new Date();
    if (agora >= FIM_DO_AVISO) return;
    setEmRecesso(agora >= INICIO_RECESSO);
    try {
      if (localStorage.getItem(STORAGE_KEY) === hojeBrasilia()) return;
    } catch {
      // localStorage indisponível
    }
    const t = setTimeout(() => setOpen(true), 600);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => {
    setOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, hojeBrasilia());
    } catch {
      // ignore
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4 animate-in fade-in duration-200"
      onClick={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="recesso-titulo"
        className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Fechar aviso"
          className="absolute right-3 top-3 z-10 rounded-full bg-white/15 p-1.5 text-white transition-colors hover:bg-white/30"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="gradient-primary px-6 pb-6 pt-8 text-center text-white">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/15">
            <CalendarDays className="h-6 w-6" aria-hidden="true" />
          </div>
          <span className="inline-block rounded-full bg-gold px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-gold-foreground">
            {emRecesso ? "Estamos em recesso" : "Em breve"}
          </span>
          <h2 id="recesso-titulo" className="mt-2 text-2xl font-bold uppercase tracking-wide">
            Recesso de fim de ano
          </h2>
          <p className="mt-1 text-base font-medium text-white/90">de {PERIODO}</p>
        </div>

        <div className="space-y-3 px-6 py-5">
          {!emRecesso && (
            <div className="flex items-center justify-between gap-3 rounded-lg bg-muted px-4 py-3">
              <span className="text-sm text-muted-foreground">Atendemos normalmente até</span>
              <span className="whitespace-nowrap font-bold text-foreground">{ULTIMO_DIA}</span>
            </div>
          )}
          <div className="flex items-center justify-between gap-3 rounded-lg bg-secondary px-4 py-3">
            <span className="text-sm text-muted-foreground">Voltamos em</span>
            <span className="whitespace-nowrap font-bold text-accent">{VOLTA}</span>
          </div>
          <p className="pt-1 text-center text-sm text-muted-foreground">
            Mensagens recebidas no recesso serão respondidas na volta. Boas festas! 🎄
          </p>
          <button
            type="button"
            onClick={close}
            className="w-full rounded-lg bg-primary py-2.5 font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Entendi
          </button>
        </div>
      </div>
    </div>
  );
}
