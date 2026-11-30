import { CheckCircle, Star } from "lucide-react"
import { StoreButtons } from "@/components/store-buttons"

const includedFeatures = [
  "Preenchimento com IA",
  "Consulta de placa",
  "Fotos e vistoria sem internet",
  "Assinatura na tela ou por link",
  "Laudo em PDF com sua marca",
  "Suporte pelo WhatsApp",
]

// Valores de referência da promoção. O preço cobrado é sempre o exibido pela Google Play.
const plans = [
  {
    category: "Avulso",
    name: "1 mês",
    originalPrice: "49,90",
    price: "29,90",
    period: "",
    billing: "Pagamento único, sem renovação",
    featured: false,
  },
  {
    category: "Assinatura",
    name: "Mensal",
    originalPrice: "39,90",
    price: "19,90",
    period: "/mês",
    billing: "Renova todo mês. Cancele quando quiser",
    badge: "Mais vantajoso",
    featured: true,
  },
  {
    category: "Avulso",
    name: "12 meses",
    originalPrice: "499,90",
    price: "299,90",
    period: "",
    billing: "Pagamento único, sem renovação",
    featured: false,
  },
]

export function Pricing() {
  return (
    <section id="planos" className="scroll-mt-20 bg-background py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Planos promocionais
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Teste grátis por 7 dias. Depois, escolha o plano dentro do app e pague pela Google Play.
          </p>
        </div>

        <div className="mx-auto mt-8 max-w-5xl border-y border-border py-5">
          <p className="text-center text-sm font-semibold text-foreground">Incluso em todos os planos</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {includedFeatures.map((feature) => (
              <li key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle className="h-4 w-4 flex-shrink-0 text-primary" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={`${plan.category}-${plan.name}`}
              className={`relative flex flex-col rounded-xl border p-6 ${
                plan.featured
                  ? "border-primary bg-primary text-primary-foreground shadow-xl md:scale-105"
                  : "border-border bg-card text-card-foreground"
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                  <Star className="h-3 w-3" />
                  {plan.badge}
                </div>
              )}

              <p className={`text-xs font-semibold uppercase tracking-wide ${plan.featured ? "text-accent" : "text-muted-foreground"}`}>
                {plan.category}
              </p>
              <h3 className="mt-1 text-xl font-semibold">{plan.name}</h3>

              <div className="mt-6">
                <p className={`text-sm ${plan.featured ? "text-ink-soft" : "text-muted-foreground"}`}>
                  de <span className="line-through">R$ {plan.originalPrice}</span> por
                </p>
                <p className="mt-1">
                  <span className="font-display text-4xl font-extrabold">R$ {plan.price}</span>
                  <span className={`text-sm ${plan.featured ? "text-ink-soft" : "text-muted-foreground"}`}>{plan.period}</span>
                </p>
              </div>

              <p className={`mt-4 text-sm ${plan.featured ? "text-ink-soft" : "text-muted-foreground"}`}>
                {plan.billing}
              </p>

            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center gap-4">
          <p className="text-center text-base font-semibold text-foreground">
            Baixe o app, teste grátis por 7 dias e escolha seu plano lá dentro.
          </p>
          <StoreButtons tone="light" align="center" />
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Valores promocionais por tempo limitado. O preço final aparece na Google Play antes da confirmação.
        </p>
      </div>
    </section>
  )
}
