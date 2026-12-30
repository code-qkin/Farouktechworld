import type { Metadata } from 'next'
import HeroSection from '@/components/HeroSection'
import ServicesSection from '@/components/ServicesSection'
import WhyChooseUsBento from '@/components/WhyChooseUsBento'
import InlineTrackerBanner from '@/components/InlineTrackerBanner'
import TestimonialsSection from '@/components/TestimonialsSection'
import FaqSection from '@/components/FaqSection'
import WorkshopLocationSection from '@/components/WorkshopLocationSection'
import { HOME_FAQS, SITE_CONFIG, buildFaqJsonLd } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'FaroukTechWorld | Phone & Gadget Repair in Mokola, Ibadan & Lagos Courier',
  description:
    'Certified phone and gadget repair workshop at Anjola House, beside Gastab Filling Station, Iyana Sele, Mokola, Ibadan. 30–45 minute OLED screen swaps, OEM batteries, flex bonding, Face ID repair, tablet repairs, accessories & express waybill repair for Lagos and Nigeria.',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_NG',
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.shortName,
    title: 'FaroukTechWorld | Phone & Gadget Repair in Mokola, Ibadan & Lagos Courier',
    description:
      '45-minute phone & gadget repairs in Mokola, Ibadan with free 30-minute diagnostics, live ticket tracking & express courier repair from Lagos and nationwide.',
    images: [
      {
        url: SITE_CONFIG.ogImage,
        width: 1200,
        height: 900,
        alt: 'FaroukTechWorld Phone & Gadget Repair Center in Mokola, Ibadan',
      },
    ],
  },
}

const HOME_FAQ_JSONLD = buildFaqJsonLd(HOME_FAQS)

export default function HomePage() {
  return (
    <div className="bg-paper text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_FAQ_JSONLD) }}
      />
      <HeroSection />
      <ServicesSection />
      <WhyChooseUsBento />
      <InlineTrackerBanner />
      <TestimonialsSection />
      <FaqSection />
      <WorkshopLocationSection />
    </div>
  )
}
