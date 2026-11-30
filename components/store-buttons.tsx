import { cn } from "@/lib/utils"
import { APP_STORE_URL, PLAY_STORE_URL } from "@/lib/links"

type Tone = "dark" | "light"

/**
 * Botões das lojas. Google Play leva à ficha oficial; App Store fica desativado com "Em breve"
 * enquanto APP_STORE_URL for null.
 * Antes de publicar, trocar o botão da Google Play pelo selo oficial (play.google.com/intl/pt-BR/badges).
 */
export function StoreButtons({
  tone = "dark",
  className,
  align = "start",
}: {
  tone?: Tone
  className?: string
  align?: "start" | "center"
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-3",
        align === "center" ? "justify-center" : "justify-center lg:justify-start",
        className,
      )}
    >
      <GooglePlayButton tone={tone} />
      <AppStoreButton tone={tone} />
    </div>
  )
}

export function GooglePlayButton({ tone = "dark", className }: { tone?: Tone; className?: string }) {
  return (
    <a
      href={PLAY_STORE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex h-14 min-w-[184px] items-center gap-3 rounded-xl bg-black px-5 text-white transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4",
        tone === "dark" ? "ring-accent/60 border border-white/25" : "ring-primary/30",
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/marca/google-play-icone.png" alt="" width={26} height={28} className="h-7 w-auto" />
      <span className="flex flex-col text-left leading-tight">
        <span className="text-[11px] font-medium uppercase tracking-wide text-white/75">Disponível no</span>
        <span className="text-lg font-semibold">Google Play</span>
      </span>
    </a>
  )
}

export function AppStoreButton({ tone = "dark" }: { tone?: Tone }) {
  const available = Boolean(APP_STORE_URL)
  const content = (
    <>
      <svg viewBox="0 0 24 28" aria-hidden="true" className="h-7 w-6 fill-current">
        <path d="M19.6 14.9c0-3.2 2.6-4.7 2.7-4.8-1.5-2.2-3.8-2.5-4.6-2.5-1.9-.2-3.8 1.1-4.8 1.1-1 0-2.5-1.1-4.1-1.1-2.1 0-4.1 1.2-5.2 3.2-2.2 3.9-.6 9.6 1.6 12.7 1.1 1.5 2.3 3.2 3.9 3.2 1.6-.1 2.2-1 4.1-1s2.5 1 4.1 1c1.7 0 2.8-1.5 3.8-3 1.2-1.7 1.7-3.4 1.7-3.5-.1 0-3.2-1.2-3.2-5.3zM16.5 5.6c.9-1.1 1.4-2.5 1.3-4-1.2.1-2.7.8-3.6 1.9-.8.9-1.5 2.4-1.3 3.9 1.4.1 2.7-.7 3.6-1.8z" />
      </svg>
      <span className="flex flex-col text-left leading-tight">
        <span className={cn("text-[11px] font-medium uppercase tracking-wide", available ? "text-white/75" : "text-accent")}>
          {available ? "Baixar na" : "Em breve na"}
        </span>
        <span className="text-lg font-semibold">App Store</span>
      </span>
    </>
  )
  const base = cn(
    "inline-flex h-14 min-w-[184px] items-center gap-3 rounded-xl bg-black px-5 text-white",
    tone === "dark" && "border border-white/25",
  )

  if (available) {
    return (
      <a
        href={APP_STORE_URL!}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(base, "transition-transform hover:-translate-y-0.5")}
      >
        {content}
      </a>
    )
  }

  // Sem ficha publicada: mesmo desenho do botão, sem link, com "Em breve na".
  return (
    <span aria-disabled="true" title="Versão para iPhone em breve" className={cn(base, "cursor-default select-none opacity-60")}>
      {content}
    </span>
  )
}
