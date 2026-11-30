import { PLAY_APP } from "@/lib/institutional"

/** Ficha oficial do app na Google Play: único canal de download e de assinatura divulgado no site. */
export const PLAY_STORE_URL = `https://play.google.com/store/apps/details?id=${PLAY_APP.packageId}`

/**
 * App Store: ainda sem ficha publicada. Enquanto for `null`, o botão aparece desativado com "Em breve".
 * Quando o app sair, preencha com o link da ficha oficial.
 */
export const APP_STORE_URL: string | null = null

const SUPPORT_WHATSAPP_NUMBER = "5511926913999"

export const SUPPORT_PHONE_DISPLAY = "+55 11 92691-3999"

function buildWhatsAppLink(message: string) {
  return `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export const SUPPORT_WHATSAPP_URL = buildWhatsAppLink(
  "Olá! Preciso de suporte com o GuinCheck.",
)

export const SALES_WHATSAPP_URL = buildWhatsAppLink(
  "Olá! Vim pelo site e quero saber mais sobre o GuinCheck.",
)

export const FLEETS_WAITLIST_WHATSAPP_URL = buildWhatsAppLink(
  "Olá! Quero saber quando sai o plano para frotas do GuinCheck.",
)
