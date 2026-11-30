import { StoreButtons } from "@/components/store-buttons"

const steps = [
  {
    number: "1",
    icon: "/images/icones/voz.png",
    title: "Preencha o chamado",
    description: "Fale ou cole a mensagem. A IA e a consulta de placa adiantam os dados.",
  },
  {
    number: "2",
    icon: "/images/icones/vistoria.png",
    title: "Faça a vistoria",
    description: "Marque só o que tiver avaria e tire as fotos, mesmo sem internet.",
  },
  {
    number: "3",
    icon: "/images/icones/laudo.png",
    title: "Colha a assinatura e envie",
    description: "Assinatura na tela ou por link, e o laudo em PDF pronto para mandar.",
  },
]

export function HowItWorks() {
  return (
    <section id="como-funciona" className="scroll-mt-20 bg-background py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Como funciona
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">Três passos. Sem papel e sem discussão por avaria.</p>
        </div>

        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((step, index) => (
            <li key={step.number} className="relative">
              {index < steps.length - 1 && (
                <div className="absolute left-[calc(50%+3.5rem)] top-12 hidden h-0.5 w-[calc(100%-7rem)] bg-border md:block" />
              )}
              <div className="flex flex-col items-center text-center">
                <div className="relative">
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-accent">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={step.icon} alt="" width={160} height={160} className="h-12 w-12 object-contain" />
                  </div>
                  <div className="absolute -right-2 -top-2 flex h-9 w-9 items-center justify-center rounded-full bg-primary font-display text-base font-extrabold text-primary-foreground">
                    {step.number}
                  </div>
                </div>
                <h3 className="mt-6 text-lg font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 max-w-xs text-sm text-muted-foreground">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-12 flex justify-center">
          <StoreButtons tone="light" align="center" />
        </div>
      </div>
    </section>
  )
}
