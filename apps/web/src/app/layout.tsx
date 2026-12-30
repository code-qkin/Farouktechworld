import type { Metadata } from 'next'
import { Bricolage_Grotesque, DM_Sans, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import FloatingConversionBar from '@/components/FloatingConversionBar'
import AiAnalyticsTracker from '@/components/AiAnalyticsTracker'
import {
  ALL_PRIMARY_KEYWORDS,
  SITE_CONFIG,
  buildLocalBusinessJsonLd,
  buildWebSiteJsonLd,
} from '@/lib/seo'

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['700'],
  variable: '--font-bricolage',
  display: 'swap',
})
const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-dm-sans',
  display: 'swap',
})
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: 'FaroukTechWorld | Phone & Gadget Repair in Mokola, Ibadan & Lagos Courier',
    template: '%s | FaroukTechWorld',
  },
  description:
    'Certified phone and gadget repair center selling original phone accessories and original OEM repair parts. Physical office at Anjola House, beside Gastab Filling Station, Iyana Sele, Mokola, Ibadan — serving customers all over the world (Ibadan, Lagos, Oyo, Osun, nationwide Nigeria & abroad) with 30–45 min screen swaps, OEM batteries, flex bonding & Face ID repair.',
  keywords: ALL_PRIMARY_KEYWORDS,
  authors: [{ name: SITE_CONFIG.name }],
  creator: SITE_CONFIG.name,
  publisher: SITE_CONFIG.name,
  alternates: {
    canonical: '/',
    types: {
      'text/markdown': '/llms.txt',
    },
  },
  verification:
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
          other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
            ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
            : undefined,
        }
      : undefined,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_NG',
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.shortName,
    title: 'FaroukTechWorld | Phone & Gadget Repair in Mokola, Ibadan & Lagos Courier',
    description:
      '45-minute OLED screen replacements, OEM batteries, flex bonding, Face ID repair, gadget repairs & live ticket tracking at Mokola, Ibadan — plus express waybill repair for Lagos and Nigeria.',
    images: [
      {
        url: SITE_CONFIG.ogImage,
        width: 1200,
        height: 900,
        alt: 'FaroukTechWorld Phone & Gadget Repair Center at Anjola House, Iyana Sele, Mokola, Ibadan',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FaroukTechWorld | Phone & Gadget Repair in Ibadan & Lagos Courier',
    description:
      'Fast iPhone, Samsung, Android & gadget repairs in Mokola, Ibadan with express waybill service from Lagos and nationwide. Free 30-minute diagnostics & warranty.',
    images: [SITE_CONFIG.ogImage],
  },
  other: {
    'geo.region': 'NG-OY',
    'geo.placename': 'Ibadan',
    'geo.position': `${SITE_CONFIG.geo.latitude};${SITE_CONFIG.geo.longitude}`,
    ICBM: `${SITE_CONFIG.geo.latitude}, ${SITE_CONFIG.geo.longitude}`,
  },
}

const SITE_GRAPH_JSONLD = {
  '@context': 'https://schema.org',
  '@graph': [buildLocalBusinessJsonLd(), buildWebSiteJsonLd()],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans min-h-screen flex flex-col bg-paper text-ink pb-20 md:pb-0">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_GRAPH_JSONLD) }}
        />
        <Navbar />
        <main className="flex-1 relative z-0">{children}</main>
        <Footer />
        <FloatingConversionBar />
        <AiAnalyticsTracker />
      </body>
    </html>
  )
}
