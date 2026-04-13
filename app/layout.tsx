import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, DM_Sans } from 'next/font/google'
import './globals.css'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-display',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-body',
})

const salonName = process.env.NEXT_PUBLIC_SALON_NAME ?? 'Venus Nails'
const primaryColor = process.env.NEXT_PUBLIC_PRIMARY_COLOR ?? '#c44dff'

export const metadata: Metadata = {
  title: salonName,
  description: `Tarjeta de fidelidad digital — ${salonName}`,
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: salonName,
  },
}

export const viewport: Viewport = {
  themeColor: '#08011a',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${cormorant.variable} ${dmSans.variable}`}>
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      </head>
      <body style={{ fontFamily: 'var(--font-body), sans-serif' }}>{children}</body>
    </html>
  )
}
