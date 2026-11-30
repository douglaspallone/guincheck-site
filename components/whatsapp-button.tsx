import Link from "next/link"
import { MessageCircle } from "lucide-react"
import { SUPPORT_WHATSAPP_URL } from "@/lib/links"

export function WhatsAppButton() {
  return (
    <Link
      href={SUPPORT_WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-24 right-4 z-50 flex h-14 w-14 md:bottom-6 md:right-6 md:h-16 md:w-16 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg hover:bg-[#20BD5A] transition-all duration-300 hover:scale-110"
      aria-label="Suporte pelo WhatsApp"
    >
      <MessageCircle className="h-7 w-7 md:h-8 md:w-8" />
    </Link>
  )
}
