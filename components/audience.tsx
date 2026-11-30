import Link from "next/link"
import { CheckCircle, Clock, MessageCircle } from "lucide-react"
import { StoreButtons } from "@/components/store-buttons"
import { FLEETS_WAITLIST_WHATSAPP_URL } from "@/lib/links"

const motorista = [
  "Checklist pronto no celular, para Remoção e SOS",
  "Comprovação do estado do veículo para o cliente",
  "Menos discussão por avaria",
  "Histórico com busca por cliente, placa ou modelo",
]

const frotas = ["Despacho para os seus motoristas", "Laudos padronizados", "Acompanhamento da operação"]

export function Audience() {
  return (
    <section id="para-quem" className="scroll-mt-20 bg-muted py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Para quem é o GuinCheck?
          </h2>
        </div>

        <div className="mx-auto mt-12 grid max-w-4xl gap-8 md:grid-cols-2">
          <div className="flex flex-col rounded-xl border-2 border-accent bg-background p-8 shadow-sm">
            <h3 className="font-display text-xl font-extrabold text-foreground">Guincheiro e pequena empresa</h3>
            <ul className="mt-6 flex-1 space-y-3">
              {motorista.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
                  <span className="text-muted-foreground">{item}</span>
                </li>
              ))}
            </ul>
            <StoreButtons tone="light" className="mt-8 lg:justify-start" />
          </div>

          <div className="flex flex-col rounded-xl border border-border bg-background p-8">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-xl font-extrabold text-foreground">Bases e frotas</h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                <Clock className="h-3 w-3" />
                Em breve
              </span>
            </div>
            <ul className="mt-6 flex-1 space-y-3">
              {frotas.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-muted-foreground" />
                  <span className="text-muted-foreground">{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href={FLEETS_WAITLIST_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex h-14 items-center justify-center gap-2 rounded-xl border border-primary px-5 font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <MessageCircle className="h-5 w-5" />
              Entrar na lista de espera
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
