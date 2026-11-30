const benefits = [
  {
    icon: "/images/icones/voz.png",
    title: "Preencha falando",
    text: "Conte o chamado ou cole a mensagem. A IA preenche e você confere.",
  },
  {
    icon: "/images/icones/assinatura-link.png",
    title: "Assinatura por link",
    text: "O cliente assina no celular dele, sem instalar nada.",
  },
  {
    icon: "/images/icones/sync.png",
    title: "Funciona sem internet",
    text: "Tudo fica salvo no aparelho e sincroniza depois.",
  },
]

export function Problem() {
  return (
    <section className="border-b-4 border-primary bg-accent py-12 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ul className="grid gap-8 sm:grid-cols-3 sm:gap-6">
          {benefits.map((benefit) => (
            <li key={benefit.title} className="flex flex-col items-center gap-3 text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={benefit.icon} alt="" width={160} height={160} className="h-16 w-16 object-contain" />
              <h2 className="font-display text-xl font-extrabold text-accent-foreground">{benefit.title}</h2>
              <p className="max-w-xs text-sm text-accent-foreground/80">{benefit.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
