import { useEffect, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { CalendarDays, X } from "lucide-react";

// Recesso de fim de ano 2026/2027 — horário de Brasília (UTC-3)
const INICIO_RECESSO = new Date("2026-12-24T00:00:00-03:00").getTime();
// Volta em 04/01/2027: a partir desse instante o pop-up deixa de aparecer
const FIM_DO_AVISO = new Date("2027-01-04T00:00:00-03:00").getTime();
// O pop-up só começa a aparecer uma semana antes do último dia de trabalho (16/12)
const INICIO_POPUP = new Date("2026-12-16T00:00:00-03:00").getTime();

// Guarda o dia (de Brasília) em que o visitante fechou o aviso: só reaparece em outro dia
const STORAGE_KEY = "okplast-recesso-2026-visto-em";
const OPEN_DELAY_MS = 600;

function hojeBrasilia() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

function fechadoHoje() {
  try {
    return localStorage.getItem(STORAGE_KEY) === hojeBrasilia();
  } catch {
    return false;
  }
}

export function HolidayPopup() {
  const [open, setOpen] = useState(false);
  const [emRecesso, setEmRecesso] = useState(false);

  useEffect(() => {
    const agora = Date.now();
    if (agora < INICIO_POPUP || agora >= FIM_DO_AVISO || fechadoHoje()) return;
    setEmRecesso(agora >= INICIO_RECESSO);
    const t = window.setTimeout(() => setOpen(true), OPEN_DELAY_MS);
    return () => window.clearTimeout(t);
  }, []);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      try {
        localStorage.setItem(STORAGE_KEY, hojeBrasilia());
      } catch {
        // localStorage indisponível: apenas fecha
      }
    }
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={handleOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-[hsl(212_55%_8%/0.7)] backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          aria-describedby="recesso-descricao"
          onOpenAutoFocus={(event) => event.preventDefault()}
          className="fixed left-1/2 top-1/2 z-[60] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl bg-background shadow-2xl duration-200 focus:outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
        >
          {/* Banner */}
          <div className="gradient-primary relative overflow-hidden px-6 pb-8 pt-9 text-center text-white">
            {/* "Chapas" decorativas */}
            <span aria-hidden="true" className="absolute -left-10 -top-12 h-36 w-36 rotate-12 rounded-3xl border border-white/25 bg-white/10" />
            <span aria-hidden="true" className="absolute -bottom-14 -right-8 h-40 w-40 -rotate-12 rounded-3xl border border-white/25 bg-white/10" />
            <span aria-hidden="true" className="absolute -right-4 top-10 h-20 w-20 rotate-[24deg] rounded-2xl border border-white/20 bg-white/5" />

            <div className="relative">
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/30 bg-white/15 shadow-lg">
                <CalendarDays className="h-7 w-7" aria-hidden="true" />
              </span>
              <p className="mx-auto mb-2 inline-block rounded-full bg-gold px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-gold-foreground shadow-md sm:text-sm">
                {emRecesso ? "Estamos em" : "Em breve estaremos em"}
              </p>
              <DialogPrimitive.Title className="text-balance text-3xl font-extrabold leading-tight sm:text-4xl">
                Recesso de Fim de Ano
              </DialogPrimitive.Title>
              <p className="mt-3 inline-block rounded-full bg-white px-4 py-1.5 text-base font-bold text-primary shadow-md sm:text-lg">
                de 24/12 a 03/01
              </p>
            </div>
          </div>

          {/* Mensagem */}
          <div id="recesso-descricao" className="px-6 pb-6 pt-5 text-center">
            {!emRecesso && (
              <p className="mb-4 flex items-center justify-center gap-2 text-base font-semibold text-foreground">
                <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent" />
                Atendimento normal até 23/12
              </p>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-muted px-3 py-3">
                <p className="flex min-h-8 items-center justify-center text-xs font-medium uppercase leading-tight tracking-wide text-muted-foreground">
                  Último dia de trabalho
                </p>
                <p className="text-2xl font-extrabold text-primary">23/12</p>
              </div>
              <div className="rounded-xl bg-secondary px-3 py-3">
                <p className="flex min-h-8 items-center justify-center text-xs font-medium uppercase leading-tight tracking-wide text-muted-foreground">
                  Voltamos em
                </p>
                <p className="text-2xl font-extrabold text-accent">04/01</p>
              </div>
            </div>

            <p className="mt-4 text-sm text-muted-foreground">
              Mensagens recebidas no recesso serão respondidas no retorno.
              <span className="font-semibold text-foreground"> Boas festas!</span>
            </p>

            <DialogPrimitive.Close className="mt-5 w-full rounded-lg bg-primary px-4 py-3 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              Entendi
            </DialogPrimitive.Close>
          </div>

          {/* X no canto superior direito */}
          <DialogPrimitive.Close
            aria-label="Fechar aviso de recesso"
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white transition-colors hover:bg-white/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
