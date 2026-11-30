"use client"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { StoreButtons } from "@/components/store-buttons"

const capturas = [
  { src: "/images/app/play-01.webp", alt: "Do chamado ao laudo: tela inicial e escolha entre Remoção e SOS" },
  { src: "/images/app/play-02.webp", alt: "Preenchimento com IA por voz ou texto" },
  { src: "/images/app/play-03.webp", alt: "Consulta de placa com marca, modelo e cor preenchidos" },
  { src: "/images/app/play-04.webp", alt: "Vistoria item a item e fotos com código" },
  { src: "/images/app/play-05.webp", alt: "Assinatura do cliente pelo próprio celular" },
  { src: "/images/app/play-06.webp", alt: "Checklist preenchido por um guincheiro parceiro" },
  { src: "/images/app/play-07.webp", alt: "Laudo em PDF com a marca da empresa" },
  { src: "/images/app/play-08.webp", alt: "Histórico com busca por cliente, placa ou modelo" },
]

export function SeeInside() {
  return (
    <section id="ver-por-dentro" className="scroll-mt-20 bg-muted py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Veja o app por dentro
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">Arraste para ver cada etapa do atendimento.</p>
        </div>

        <Carousel opts={{ align: "start" }} className="mt-12" aria-label="Telas do aplicativo">
          <CarouselContent className="-ml-4">
            {capturas.map((captura) => (
              <CarouselItem key={captura.src} className="basis-[78%] pl-4 sm:basis-1/2 md:basis-1/3 lg:basis-1/4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={captura.src}
                  alt={captura.alt}
                  width={720}
                  height={1280}
                  loading="lazy"
                  className="h-auto w-full rounded-2xl shadow-sm ring-1 ring-black/5"
                />
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="mt-8 flex items-center justify-center gap-3">
            <CarouselPrevious className="static h-11 w-11 translate-y-0 border-primary/20" />
            <CarouselNext className="static h-11 w-11 translate-y-0 border-primary/20" />
          </div>
        </Carousel>

        <div className="mt-10 flex justify-center">
          <StoreButtons tone="light" align="center" />
        </div>
      </div>
    </section>
  )
}
