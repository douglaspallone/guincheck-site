"use client"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const faqs = [
  {
    question: "Como começo a usar?",
    answer: "Baixe o GuinCheck na Google Play, crie sua conta e use grátis por 7 dias. Depois, escolha o plano dentro do app.",
  },
  {
    question: "Tenho iPhone. Posso usar?",
    answer: "A versão para iPhone está a caminho da App Store. Por enquanto, o GuinCheck está disponível para Android.",
  },
  {
    question: "Já uso o GuinCheck pelo navegador. E agora?",
    answer: "Seu acesso continua. Para passar para o app da Google Play, entre com o mesmo login. Se precisar, ajudamos pelo WhatsApp.",
  },
  {
    question: "Funciona sem internet?",
    answer: "Sim. Dados, vistoria e fotos ficam salvos no aparelho. A IA, a consulta de placa e o envio para a nuvem precisam de conexão.",
  },
  {
    question: "O cliente precisa instalar alguma coisa para assinar?",
    answer: "Não. Ele pode assinar na tela do seu celular ou receber um link e assinar pelo celular dele, sem login.",
  },
  {
    question: "Como cancelo a assinatura?",
    answer: "Pela Google Play, em Pagamentos e assinaturas. O acesso continua até o fim do período já pago.",
  },
]

export function FAQ() {
  return (
    <section id="faq" className="scroll-mt-20 bg-muted py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Perguntas frequentes
          </h2>
        </div>

        <Accordion type="single" collapsible className="mt-10 space-y-3">
          {faqs.map((faq, index) => (
            <AccordionItem
              key={faq.question}
              value={`item-${index}`}
              className="rounded-lg border border-border bg-background px-6 data-[state=open]:border-primary/40"
            >
              <AccordionTrigger className="py-4 text-left text-base font-semibold text-foreground hover:no-underline">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="pb-4 text-muted-foreground">{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
