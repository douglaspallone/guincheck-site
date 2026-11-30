const features = [
  {
    icon: "/images/icones/voz.png",
    title: "Preencher com IA",
    description: "Fale ou cole a mensagem do chamado. Cliente, veículo e endereços aparecem para você conferir antes de aplicar.",
  },
  {
    icon: "/images/icones/placa.png",
    title: "Consulta de placa",
    description: "Digite a placa e o app traz marca, modelo, cor e tipo do veículo.",
  },
  {
    icon: "/images/icones/vistoria.png",
    title: "Vistoria e fotos",
    description: "Tudo começa como OK: marque só o que estiver avariado ou ausente. Fotos com código, em sequência.",
  },
  {
    icon: "/images/icones/assinatura-link.png",
    title: "Assinatura por link",
    description: "Cliente na coleta e recebedor no destino assinam pelo próprio celular, sem login.",
  },
  {
    icon: "/images/icones/laudo.png",
    title: "Laudo em PDF com sua marca",
    description: "Logotipo, vistoria item a item, fotos e assinaturas. Compartilhe direto do app.",
  },
  {
    icon: "/images/icones/parceiro.png",
    title: "Trabalho com parceiro",
    description: "Envie um link para outro guincheiro preencher o atendimento. Você acompanha e confere tudo.",
  },
]

export function Features() {
  return (
    <section id="recursos" className="scroll-mt-20 bg-background py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-balance font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Tudo o que o atendimento pede, em um só app
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">Remoção ou SOS, do chamado à assinatura.</p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-xl border border-border bg-card p-6 transition-colors duration-300 hover:border-accent"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-accent">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={feature.icon} alt="" width={160} height={160} className="h-10 w-10 object-contain" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-card-foreground">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
