import { StoreButtons } from "@/components/store-buttons"

const telas = [
  { src: "/images/app/tela-inicio.webp", alt: "Tela inicial do GuinCheck com o botão Novo atendimento" },
  { src: "/images/app/tela-ia-confira.webp", alt: "Dados do chamado sugeridos pela IA para conferência" },
  { src: "/images/app/tela-concluido.webp", alt: "Atendimento finalizado com o laudo em PDF pronto para compartilhar" },
]

// Atrasos negativos: cada tela aparece por 4 s, em sequência, num ciclo de 12 s.
const atrasos = ["0s", "-8s", "-4s"]

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-primary">
      <div className="faixa-sinalizacao h-2" aria-hidden="true" />
      <div className="absolute inset-0 top-2 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:4rem_4rem]" />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="text-center lg:text-left">
            <p className="inline-flex items-center rounded-full bg-accent/15 px-4 py-1.5 text-sm font-semibold text-accent">
              7 dias grátis para testar
            </p>

            <h1 className="mt-6 text-balance font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-primary-foreground sm:text-5xl xl:text-6xl">
              Do chamado ao laudo, <span className="text-accent">tudo no celular.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-pretty text-lg text-ink-soft sm:text-xl lg:mx-0">
              Preencha o chamado falando, faça a vistoria com fotos, colha a assinatura do cliente por link e entregue um laudo em PDF com a sua marca.
            </p>

            <StoreButtons className="mt-9" />

            <p className="mt-5 text-sm text-ink-soft/80">
              Funciona mesmo sem internet. Versão para iPhone em breve.
            </p>
          </div>

          <div className="flex justify-center lg:justify-end">
            <div className="relative">
              <div className="relative h-[480px] w-[230px] overflow-hidden rounded-[2.75rem] border-[9px] border-[#1d2b4d] bg-white shadow-2xl ring-1 ring-white/10 sm:h-[600px] sm:w-[288px]">
                {telas.map((tela, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={tela.src}
                    src={tela.src}
                    alt={i === 0 ? tela.alt : ""}
                    aria-hidden={i === 0 ? undefined : true}
                    width={562}
                    height={1218}
                    loading={i === 0 ? "eager" : "lazy"}
                    className="tela-ciclo absolute inset-0 h-full w-full object-cover object-top"
                    style={{ animationDelay: atrasos[i] }}
                  />
                ))}
              </div>
              <div className="absolute -bottom-5 -left-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-accent shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/icones/laudo.png" alt="" width={120} height={158} className="h-12 w-auto" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
