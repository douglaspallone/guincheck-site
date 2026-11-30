import React from "react"
import type { Metadata, Viewport } from 'next'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import '@fontsource/archivo/800.css'
import { ConditionalAnalytics } from '@/components/conditional-analytics'
import './globals.css'

const TITLE = 'GuinCheck | Checklist de remoção e SOS com IA e laudo em PDF'
const DESCRIPTION =
  'App para guincheiro: preencha o chamado com IA, consulte a placa, faça a vistoria com fotos, colete assinaturas por link e entregue um laudo em PDF com a sua marca. Baixe na Google Play.'

export const metadata: Metadata = {
  metadataBase: new URL('https://guincheck.com.br'),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: 'https://guincheck.com.br',
    siteName: 'GuinCheck',
    locale: 'pt_BR',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'GuinCheck' }],
  },
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#0a1a3d',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <body className={`font-sans antialiased`}>
        {children}
        <ConditionalAnalytics />
      </body>
    </html>
  )
}
