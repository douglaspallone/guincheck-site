"use client"

import { useEffect, useState } from "react"
import { PLAY_STORE_URL } from "@/lib/links"

/** Barra fixa só no celular: aparece depois que a abertura sai da tela. */
export function MobileCtaBar() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-300 md:hidden ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
      aria-hidden={!visible}
    >
      <a
        href={PLAY_STORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={visible ? 0 : -1}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary font-semibold text-primary-foreground"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/marca/google-play-icone.png" alt="" width={18} height={19} className="h-[18px] w-auto" />
        Baixar grátis na Google Play
      </a>
    </div>
  )
}
