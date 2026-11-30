import Link from "next/link"
import { MessageCircle } from "lucide-react"
import { StoreButtons } from "@/components/store-buttons"
import { SALES_WHATSAPP_URL } from "@/lib/links"

export function FinalCTA() {
  return (
    <section className="bg-primary py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="text-balance font-display text-3xl font-extrabold tracking-tight text-primary-foreground sm:text-4xl lg:text-5xl">
          Seu próximo atendimento já pode sair com laudo.
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-ink-soft">
          Baixe o GuinCheck e teste grátis por 7 dias.
        </p>

        <StoreButtons align="center" className="mt-9" />

        <Link
          href={SALES_WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 text-center text-sm font-semibold text-ink-soft underline-offset-4 hover:text-accent hover:underline"
        >
          <MessageCircle className="h-4 w-4" />
          Ficou com dúvida? Fale com a gente no WhatsApp
        </Link>
      </div>
    </section>
  )
}
