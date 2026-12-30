export const SITE_CONFIG = {
  name: 'FaroukTechWorld Limited',
  shortName: 'FaroukTechWorld',
  url: 'https://farouktechworld.com',
  phone: '+2348095115931',
  phoneDisplay: '+234 809 511 5931',
  whatsappNumber: '2348095115931',
  logo: 'https://farouktechworld.com/logo.png',
  ogImage: '/images/hero.jpeg',
  address: {
    streetAddress: 'Anjola House, Beside Gastab Filling Station, Iyana Sele, Mokola',
    addressLocality: 'Ibadan',
    addressRegion: 'Oyo State',
    postalCode: '200285',
    addressCountry: 'NG',
  },
  geo: {
    latitude: 7.4018,
    longitude: 3.8906,
  },
  mapsUrl: 'https://maps.google.com/?q=Gastab+Filling+Station+Iyana+Sele+Mokola+Ibadan',
  hours: 'Mon to Sat, 9:00 AM to 6:00 PM',
  ratingValue: '4.9',
  reviewCount: '320',
} as const

export function getWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`
}

export const SEO_KEYWORDS = {
  core: [
    'phone repairs',
    'phone repair',
    'gadget repair',
    'gadget repairs',
    'phone and gadget repair',
    'smartphone repair',
    'mobile phone repair',
    'device repairs',
    'tablet and gadget repair',
    'phone repairs near me',
    'gadget repair near me',
    'same-day phone repair',
    'express gadget repair',
    'certified phone repair shop',
  ],
  mokolaIbadan: [
    'phone repair in Mokola Ibadan',
    'gadget repair in Mokola Ibadan',
    'phone repair in Ibadan',
    'gadget repair in Ibadan',
    'best phone repair shop in Ibadan',
    'Anjola House Iyana Sele Mokola',
    'phone repair near Bodija Ibadan',
    'phone repair UI Agbowo',
    'Ring Road Ibadan phone repair',
    'Challenge Ibadan phone repair',
    'Akobo Ibadan phone repair',
    'Dugbe Ibadan phone repair',
    'Oluyole Ibadan phone repair',
    'Iwo Road Ibadan phone repair',
    'Oyo State phone repair',
  ],
  lagosNigeria: [
    'phone repair Lagos',
    'gadget repair Lagos',
    'phone repair near me Lagos',
    'mail-in phone repair Lagos',
    'courier gadget repair Lagos',
    'Ikeja Lekki Victoria Island Surulere Yaba phone repair',
    'phone repair Osun',
    'gadget repair Oyo State',
    'phone repair in Nigeria',
    'gadget repair Nigeria',
    'nationwide phone repair Nigeria',
    'Ogun Abeokuta Abuja gadget repair',
    'international mail-in phone repair Nigeria',
    'worldwide phone and gadget repair',
  ],
  brandsFaults: [
    'iPhone repair Ibadan',
    'iPhone screen replacement Ibadan',
    'iPhone repair Lagos',
    'all iPhone series repair',
    'Samsung repair Ibadan',
    'Samsung screen replacement',
    'Tecno phone repair',
    'Infinix phone repair',
    'Xiaomi Redmi repair',
    'Google Pixel repair Nigeria',
    'iPad repair Ibadan',
    'Android phone repair',
    'smartwatch and tablet repair',
    'OLED screen replacement',
    'phone battery replacement',
    'charging port repair',
    'display line and ink removal',
    'screen flex bonding',
    'Face ID repair',
    'back glass laser replacement',
    'phone software flashing',
    'OEM phone repair parts',
    'original phone repair parts',
    'OEM phone spare parts Ibadan',
    'phone accessories Ibadan',
    'original phone accessories',
    'buy original phone accessories Nigeria',
  ],
} as const

export const ALL_PRIMARY_KEYWORDS: string[] = [
  ...SEO_KEYWORDS.core,
  ...SEO_KEYWORDS.mokolaIbadan,
  ...SEO_KEYWORDS.lagosNigeria,
  ...SEO_KEYWORDS.brandsFaults,
]

export const HOME_FAQS: LocationFaq[] = [
  {
    q: 'How long does a screen or battery replacement take?',
    a: 'Most iPhone and Samsung screen or battery swaps finish in 30 to 45 minutes while you wait. Precision display flex bonding, line removal, or housing swaps take a few hours to 24 hours.',
  },
  {
    q: 'Will I lose my data during hardware repair?',
    a: 'No. In 99% of hardware swaps (screens, batteries, charging ports, cameras), your photos, apps, and chats stay completely untouched.',
  },
  {
    q: 'When do I pay for my repair?',
    a: 'You pay only after you inspect and test your repaired device in person. Initial 30-minute diagnostics are ₦0 with zero obligation.',
  },
  {
    q: 'Do repairs come with a warranty?',
    a: 'Yes. Every certified screen, battery, and hardware repair includes workshop warranty protection. Check our Pricing page for exact terms by device.',
  },
  {
    q: 'Can I walk in without an appointment?',
    a: 'Yes, walk-ins are welcome Mon to Sat, 9:00 AM to 6:00 PM at Anjola House, beside Gastab Filling Station, Iyana Sele, Mokola, Ibadan. Messaging us on WhatsApp ahead lets us pre-reserve your exact part.',
  },
  {
    q: 'What phones and gadgets do you repair?',
    a: 'We repair iPhones, Samsung Galaxy, Tecno, Infinix, Xiaomi/Redmi, Google Pixel, iPads, Android tablets, smartwatches, and everyday audio gadgets — covering OLED screens, batteries, charging ports, cameras, Face ID, back glass, software flashing, flex bonding, and screen line removal.',
  },
  {
    q: 'Can I send my phone or gadget from Lagos or outside Ibadan for repair?',
    a: 'Yes. Customers in Lagos (Ikeja, Lekki, Victoria Island, Surulere, Yaba) and across Nigeria can ship devices via insured express waybill or courier to our flagship lab in Mokola, Ibadan. We share free diagnostic video proof, live online ticket tracking, and only bill after showing your repaired device tested and working.',
  },
]

export const SUPPORTED_DEVICES = [
  'All iPhone series (every model, classic to latest)',
  'Samsung Galaxy S, A, Note & Z series',
  'Tecno Camon, Spark & Phantom',
  'Infinix Note, Hot & Zero',
  'Xiaomi, Redmi & POCO',
  'Google Pixel smartphones',
  'iPads & Android tablets',
  'Smartwatches & audio gadgets',
]

export interface LocationFaq {
  q: string
  a: string
}

export interface LocationPageData {
  slug: 'mokola-ibadan' | 'ibadan' | 'lagos' | 'nigeria'
  name: string
  shortTitle: string
  badge: string
  serviceMode: string
  metaTitle: string
  metaDescription: string
  keywords: string[]
  h1: string
  lead: string
  directAnswer: string
  turnaround: string
  areasCovered: string[]
  whyChoose: { title: string; desc: string }[]
  steps: { title: string; desc: string }[]
  supportedDevices: string[]
  faqs: LocationFaq[]
}

export const LOCATION_PAGES: LocationPageData[] = [
  {
    slug: 'mokola-ibadan',
    name: 'Mokola, Ibadan',
    shortTitle: 'Mokola Flagship Workshop',
    badge: 'Flagship Walk-In Workshop',
    serviceMode: 'Walk-in lab (30–45 min repairs)',
    metaTitle: 'Phone & Gadget Repair in Mokola, Ibadan | Walk-In Workshop',
    metaDescription:
      'Walk-in phone and gadget repair at Anjola House, beside Gastab Filling Station, Iyana Sele, Mokola, Ibadan. 30–45 minute OLED screen swaps, OEM batteries, Face ID & display flex bonding with free 30-minute diagnostics.',
    keywords: [
      'phone repair Mokola Ibadan',
      'gadget repair Mokola Ibadan',
      'phone repair shop Mokola',
      'Iyana Sele Mokola phone repair',
      'Anjola House phone repair',
      'iPhone screen replacement Mokola Ibadan',
      'Samsung repair Mokola',
      'phone accessories Mokola Ibadan',
      'phone repairs near me Mokola',
    ],
    h1: 'Phone & gadget repair in Mokola, Ibadan.',
    lead: 'Our flagship walk-in repair lab sits at Anjola House, beside Gastab Filling Station, Iyana Sele, Mokola. Walk in with a cracked phone, tablet, or battery issue and get a free 30-minute diagnostic before you approve any repair.',
    directAnswer:
      'FaroukTechWorld Limited operates its flagship phone and gadget repair workshop at Anjola House, beside Gastab Filling Station, Iyana Sele, Mokola, Ibadan (Oyo State 200285). Open Monday to Saturday from 9:00 AM to 6:00 PM, the workshop completes most iPhone, Samsung, and Android screen or battery replacements in 30 to 45 minutes while customers wait. Diagnostics are ₦0, data stays untouched on hardware swaps, and every certified repair includes workshop warranty protection.',
    turnaround: '30–45 minutes while you wait (screens & batteries)',
    areasCovered: [
      'Iyana Sele',
      'Mokola Roundabout',
      'Sabo',
      'Adamasingba',
      'Premier Hotel axis',
      'Dugbe',
      'Bodija',
      'Agodi',
      'Queen Elizabeth Road',
      'Total Garden',
      'U.I. / Samonda',
    ],
    whyChoose: [
      {
        title: 'Right beside Gastab, Iyana Sele',
        desc: 'Easy to locate along the Mokola axis with straightforward parking and walk-in service from Monday to Saturday.',
      },
      {
        title: '45-minute express swaps',
        desc: 'Common iPhone, Samsung, Tecno, and Infinix OLED screens, batteries, and charging ports are fixed while you wait.',
      },
      {
        title: 'Free diagnostics & live tracking',
        desc: 'Every check starts at ₦0. For flex bonding, Face ID, or housing work, follow your repair step by step with a live ticket ID.',
      },
      {
        title: 'OEM parts & accessories in store',
        desc: 'Shop genuine replacement screens, zero-cycle batteries, fast chargers, tempered glass, and protective cases on the spot.',
      },
    ],
    steps: [
      {
        title: 'Walk in or message ahead',
        desc: 'Visit Anjola House, beside Gastab Filling Station, Iyana Sele, Mokola — or message us on WhatsApp to reserve your exact part.',
      },
      {
        title: 'Free 30-minute diagnostic',
        desc: 'A certified technician inspects your phone or gadget and confirms the exact cost before turning a single screw.',
      },
      {
        title: 'Test first, pay when satisfied',
        desc: 'Most hardware repairs finish within 45 minutes. Inspect True Tone, touch, cameras, and charging in person before paying.',
      },
    ],
    supportedDevices: SUPPORTED_DEVICES,
    faqs: [
      {
        q: 'Exactly where is FaroukTechWorld located in Mokola, Ibadan?',
        a: 'We are at Anjola House, beside Gastab Filling Station, Iyana Sele, Mokola, Ibadan, Oyo State. It is a few minutes from Mokola Roundabout, Sabo, Adamasingba, and Dugbe.',
      },
      {
        q: 'Do I need an appointment to repair my phone or gadget in Mokola?',
        a: 'No appointment is needed. Walk-ins are welcome Monday to Saturday, 9:00 AM to 6:00 PM. You can also send your device model on WhatsApp ahead so we reserve the part for you.',
      },
      {
        q: 'How long do repairs take at the Mokola workshop?',
        a: 'Screen replacements, batteries, charging ports, and back glass jobs usually finish in 30 to 45 minutes. Precision display flex bonding, line removal, and housing swaps take a few hours to 24 hours.',
      },
      {
        q: 'Do you sell phone accessories and replacement parts in Mokola?',
        a: 'Yes. Alongside repairs, we stock OEM screens, batteries, charging flexes, fast chargers, cases, and tempered glass at transparent workshop prices.',
      },
    ],
  },
  {
    slug: 'ibadan',
    name: 'Ibadan, Oyo State',
    shortTitle: 'All Ibadan Neighborhoods',
    badge: 'Walk-In & Dispatch Pickup',
    serviceMode: 'Walk-in or local Ibadan dispatch rider',
    metaTitle: 'Best Phone & Gadget Repair in Ibadan | Same-Day Fixes',
    metaDescription:
      'Trusted phone and gadget repair across Ibadan — serving Bodija, UI/Agbowo, Ring Road, Challenge, Akobo, Dugbe, Oluyole, Jericho & Iwo Road. Visit our Mokola lab or send via dispatch rider for same-day repair with warranty.',
    keywords: [
      'phone repair in Ibadan',
      'gadget repair in Ibadan',
      'best phone repair shop in Ibadan',
      'phone repair near Bodija Ibadan',
      'phone repair UI Agbowo',
      'Ring Road Ibadan phone repair',
      'Challenge Ibadan phone repair',
      'Akobo Ibadan phone repair',
      'Dugbe Ibadan phone repair',
      'Oluyole Ibadan phone repair',
      'Iwo Road Ibadan phone repair',
      'Oyo State phone repair',
    ],
    h1: 'Phone & gadget repair across Ibadan.',
    lead: 'From Bodija and UI/Agbowo to Ring Road, Akobo, Challenge, and Oluyole, customers across Ibadan trust FaroukTechWorld in Mokola for honest pricing, same-day repairs, and precision display & Face ID restoration.',
    directAnswer:
      'FaroukTechWorld Limited is a top-rated (4.9/5) phone and gadget repair center serving all of Ibadan from its flagship workshop at Anjola House, Iyana Sele, Mokola. Customers in Bodija, UI/Agbowo, Dugbe, Ring Road, Challenge, Akobo, Jericho, Oluyole, Sango, Samonda, and Iwo Road can walk in directly or use a local dispatch rider for same-day repairs, free 30-minute diagnostics, live online ticket tracking, and warranty protection.',
    turnaround: 'Same-day for most screen, battery & port repairs',
    areasCovered: [
      'Mokola',
      'Bodija',
      'UI / Agbowo',
      'Ring Road',
      'Challenge',
      'Akobo',
      'Dugbe',
      'Oluyole',
      'Jericho',
      'Sango',
      'Samonda',
      'Iwo Road',
      'Apata',
      'Agodi',
      'Ologuneru',
      'Bashorun',
    ],
    whyChoose: [
      {
        title: '10,000+ devices restored in Ibadan',
        desc: 'Backed by 8+ years of bench experience, a 98% first-time fix rate, and 4.9-star customer reviews across Oyo State.',
      },
      {
        title: 'Precision display & Face ID lab',
        desc: 'Screen baking, flex bonding, line and ink removal, Face ID restoration, and laser back glass removal under 4K magnification.',
      },
      {
        title: 'Dispatch drop-off across Ibadan',
        desc: 'Too busy to cross town? Send your phone or tablet via dispatch rider, track every stage online, and receive video proof before payment.',
      },
      {
        title: 'Transparent published prices',
        desc: 'Check live model-by-model rates on our pricing page before visiting — no surprise fees or guesswork.',
      },
    ],
    steps: [
      {
        title: 'Check price or request a quote',
        desc: 'Browse our live Ibadan repair price list or message your phone model and fault on WhatsApp for an instant estimate.',
      },
      {
        title: 'Walk in or dispatch to Mokola',
        desc: 'Bring your device to Anjola House, Iyana Sele, Mokola, or send it via a local dispatch rider from anywhere in Ibadan.',
      },
      {
        title: 'Track live & pick up tested',
        desc: 'Follow your ticket ID on our tracking page. Test the repaired gadget in person (or via WhatsApp video) and pay only when it works.',
      },
    ],
    supportedDevices: SUPPORTED_DEVICES,
    faqs: [
      {
        q: 'Which parts of Ibadan do you serve?',
        a: 'We serve every neighborhood in Ibadan including Mokola, Bodija, UI/Agbowo, Samonda, Sango, Dugbe, Jericho, Ring Road, Challenge, Oluyole, Akobo, Bashorun, Iwo Road, and Apata — both walk-in and via dispatch rider.',
      },
      {
        q: 'Can I send my phone by dispatch rider instead of visiting Mokola?',
        a: 'Yes. Message us on WhatsApp first to confirm your booking and get a ticket ID. Send the device to Anjola House, Iyana Sele, Mokola, and we will share diagnostic video proof before returning it.',
      },
      {
        q: 'What if another repair shop in Ibadan could not fix my screen or Face ID?',
        a: 'We specialize in second-opinion display diagnostics, flex bonding, line and ink removal, Face ID restoration, and OEM screen swaps. If we cannot fix it, our diagnostic fee is ₦0.',
      },
      {
        q: 'How much does iPhone or Samsung screen replacement cost in Ibadan?',
        a: 'Exact prices vary by model and display grade (OLED vs Incell). You can view live, up-to-date prices on our Pricing page or lock your quote in seconds via WhatsApp.',
      },
    ],
  },
  {
    slug: 'lagos',
    name: 'Lagos State',
    shortTitle: 'Lagos Express Courier',
    badge: 'Express Waybill & Courier Repair',
    serviceMode: 'Insured waybill to our Mokola, Ibadan lab',
    metaTitle: 'Phone & Gadget Repair for Lagos | Express Waybill & OEM Lab',
    metaDescription:
      'Reliable phone and gadget repair for Lagos customers in Ikeja, Lekki, Victoria Island, Surulere & Yaba via insured express waybill to FaroukTechWorld’s certified display & hardware repair lab in Mokola, Ibadan. Free diagnostics, live ticket tracking & warranty.',
    keywords: [
      'phone repair Lagos',
      'gadget repair Lagos',
      'phone repair near me Lagos',
      'mail-in phone repair Lagos',
      'courier gadget repair Lagos',
      'iPhone repair Lagos',
      'Ikeja phone repair',
      'Lekki gadget repair',
      'Victoria Island phone repair',
      'Surulere Yaba phone repair',
      'screen flex bonding Lagos',
      'display line removal Lagos',
    ],
    h1: 'Trusted phone & gadget repair for Lagos customers.',
    lead: 'Tired of guesswork repairs or unverified parts? Send your device from Ikeja, Lekki, Victoria Island, Surulere, or Yaba via express insured waybill directly to FaroukTechWorld’s certified repair lab in Mokola, Ibadan.',
    directAnswer:
      'FaroukTechWorld Limited serves Lagos customers across Ikeja, Lekki, Victoria Island, Ikoyi, Surulere, Yaba, and the Lagos Mainland through an insured express waybill and courier repair service. Devices are sent to our flagship certified repair lab in Mokola, Ibadan — there is no walk-in counter in Lagos — where technicians provide free diagnostic video proof, live online ticket tracking, genuine OEM parts, and warranty coverage. You only pay after seeing your device tested and working.',
    turnaround: '24–72 hours round-trip depending on courier & repair type',
    areasCovered: [
      'Ikeja',
      'Lekki',
      'Victoria Island',
      'Ikoyi',
      'Surulere',
      'Yaba',
      'Gbagada',
      'Ogba',
      'Ikorodu',
      'Ajah',
      'Maryland',
      'Festac',
      'Magodo',
      'Isolo',
    ],
    whyChoose: [
      {
        title: 'Certified lab, zero part-swapping risk',
        desc: 'Every courier repair receives a documented ticket ID and condition check on arrival, with transparent OEM part grades.',
      },
      {
        title: 'Free diagnostic video proof',
        desc: 'Before any work starts, we record what is wrong and share the exact repair quote on WhatsApp for your approval.',
      },
      {
        title: 'Live online ticket tracking',
        desc: 'Track your Lagos shipment from lab check-in through repair, testing, and return dispatch on our Track Repair page.',
      },
      {
        title: 'Pay only after tested proof',
        desc: 'We send a full functionality video (touch, True Tone, Face ID, cameras, charging) before billing and insured return shipping.',
      },
    ],
    steps: [
      {
        title: 'Book & confirm your quote',
        desc: 'Request a quote on our site or WhatsApp with your phone or gadget model and issue. We assign your official ticket ID.',
      },
      {
        title: 'Ship via Lagos–Ibadan express courier',
        desc: 'Pack your device safely and send it via a verified inter-state courier or waybill park from Lagos to our Mokola, Ibadan workshop.',
      },
      {
        title: 'Repair, video proof & insured return',
        desc: 'We diagnose, repair with OEM parts, send video test proof, and dispatch your gadget back to Lagos with full warranty protection.',
      },
    ],
    supportedDevices: SUPPORTED_DEVICES,
    faqs: [
      {
        q: 'Do you have a physical walk-in shop in Lagos?',
        a: 'No — our flagship physical workshop and display repair lab is located at Anjola House, Iyana Sele, Mokola, Ibadan. We serve Lagos customers strictly through fast, insured express waybill and courier repair with live ticket tracking.',
      },
      {
        q: 'Why do Lagos customers ship phones and gadgets to FaroukTechWorld in Ibadan?',
        a: 'Many Lagos customers prefer a specialist workshop for display flex bonding, line and ink removal, Face ID fixes, and verified OEM OLED screens — backed by transparent published pricing, video proof before payment, and a 4.9-star track record.',
      },
      {
        q: 'How long does a Lagos-to-Ibadan courier repair take?',
        a: 'Standard screen, battery, and port repairs are completed the same day your package arrives at our Mokola lab, so total round-trip is typically 24 to 72 hours depending on your chosen courier schedule.',
      },
      {
        q: 'When do I pay for a mail-in repair from Lagos?',
        a: 'Diagnostic inspection is ₦0. You only approve and pay after we send clear video proof showing your repaired phone or gadget fully tested and working.',
      },
    ],
  },
  {
    slug: 'nigeria',
    name: 'Nigeria & Worldwide',
    shortTitle: 'Nationwide & Worldwide Mail-In',
    badge: 'Nationwide & Worldwide Courier',
    serviceMode: 'Insured courier from Nigeria & worldwide (abroad)',
    metaTitle: 'Nationwide & Worldwide Phone & Gadget Repair | Mail-In Lab Nigeria',
    metaDescription:
      'Send your phone, tablet, or gadget from Lagos, Ibadan, Oyo, Osun, Ogun, Abuja, anywhere in Nigeria, or worldwide (abroad) via insured waybill/courier to FaroukTechWorld’s certified repair lab in Mokola, Ibadan. Live tracking & warranty.',
    keywords: [
      'phone repair in Nigeria',
      'gadget repair Nigeria',
      'nationwide phone repair Nigeria',
      'mail-in gadget repair Nigeria',
      'phone repair Osun',
      'gadget repair Oyo State',
      'Ogun Abeokuta phone repair',
      'Abuja gadget repair',
      'Osogbo Ife phone repair',
      'Akure Ilorin phone repair',
      'Port Harcourt phone repair',
      'Google Pixel repair Nigeria',
      'iPhone flex bonding Nigeria',
      'international mail-in phone repair Nigeria',
      'worldwide phone and gadget repair',
    ],
    h1: 'Nationwide & worldwide mail-in phone & gadget repair.',
    lead: 'We work with customers everywhere — from Lagos, Ibadan, Oyo, Osun, Ogun, and Abuja to all 36 Nigerian states and worldwide (abroad). Ship your smartphone, tablet, or gadget via insured courier or waybill to our certified lab in Mokola, Ibadan.',
    directAnswer:
      'FaroukTechWorld Limited provides nationwide and worldwide mail-in phone and gadget repair from its certified laboratory in Mokola, Ibadan (Oyo State). Customers in Lagos, Ibadan, Oyo, Osun (Osogbo, Ile-Ife), Ogun (Abeokuta, Sagamu, Ijebu-Ode), Ondo (Akure), Ekiti, Kwara (Ilorin), Abuja (FCT), Port Harcourt, all 36 Nigerian states, and abroad ship devices via verified waybill or international courier, monitor progress via live online ticket ID, receive video test confirmation, and enjoy workshop warranty protection on return delivery.',
    turnaround: 'Same-day lab repair on arrival + courier transit time',
    areasCovered: [
      'Lagos State',
      'Ogun (Abeokuta, Sagamu, Ijebu-Ode)',
      'Osun (Osogbo, Ile-Ife)',
      'Ondo (Akure)',
      'Ekiti (Ado-Ekiti)',
      'Kwara (Ilorin)',
      'Abuja (FCT)',
      'Port Harcourt',
      'Benin City',
      'Enugu',
      'Kano',
      'Kaduna',
    ],
    whyChoose: [
      {
        title: 'Specialist repairs hard to find locally',
        desc: 'Rare OLED displays, Google Pixel parts, Face ID flexes, charging port repairs, screen baking, and line removal.',
      },
      {
        title: 'Documented check-in & live status',
        desc: 'Every parcel gets an official ticket ID you can check 24/7 at farouktechworld.com/track-order.',
      },
      {
        title: 'Video proof before return dispatch',
        desc: 'We verify every function on camera and send it to your WhatsApp before you pay the balance and we ship back.',
      },
      {
        title: 'No fix, zero diagnostic fee',
        desc: 'If a device cannot be economically repaired, you pay ₦0 for diagnostics — only return courier applies.',
      },
    ],
    steps: [
      {
        title: 'Get your quote & ticket ID',
        desc: 'Submit your device model and issue via our quote tool or WhatsApp to confirm part availability and pricing.',
      },
      {
        title: 'Waybill to Mokola, Ibadan',
        desc: 'Send your gadget using a trusted inter-state courier or transport waybill and share the tracking slip with our team.',
      },
      {
        title: 'Approve video test & receive back',
        desc: 'Track live online, approve the repair test video, settle the invoice, and receive your device safely packed with warranty.',
      },
    ],
    supportedDevices: SUPPORTED_DEVICES,
    faqs: [
      {
        q: 'How do I safely send my phone or gadget from another state in Nigeria?',
        a: 'Power off the device, wrap it in bubble wrap inside a sturdy box, remove SIM cards if preferred, and dispatch through a verified courier or inter-state waybill to Mokola, Ibadan. Share the waybill receipt on WhatsApp.',
      },
      {
        q: 'Which states and countries do you accept mail-in repairs from?',
        a: 'We accept devices from Lagos, Ibadan, Oyo, Osun, all 36 Nigerian states, Abuja (FCT), and worldwide (abroad) via verified inter-state waybill or international courier, with live ticket tracking and video proof before return shipping.',
      },
      {
        q: 'Can I track my mail-in repair status online?',
        a: 'Yes. Once your device arrives at our Mokola workshop, enter your FTW ticket ID on our Track Repair page for real-time status updates.',
      },
      {
        q: 'Are repairs covered by warranty for out-of-state customers?',
        a: 'Yes. All certified hardware repairs include the same workshop warranty coverage as walk-in repairs in Ibadan. See our Pricing page for terms by service.',
      },
    ],
  },
]

export function getLocationBySlug(slug: string): LocationPageData | undefined {
  return LOCATION_PAGES.find((loc) => loc.slug === slug)
}

export function buildLocalBusinessJsonLd() {
  return {
    '@type': ['LocalBusiness', 'MobilePhoneStore'],
    '@id': `${SITE_CONFIG.url}/#organization`,
    name: SITE_CONFIG.name,
    alternateName: SITE_CONFIG.shortName,
    description:
      'Certified phone and gadget repair center and store selling original phone accessories and original OEM repair parts. Physical office at Anjola House, beside Gastab Filling Station, Iyana Sele, Mokola, Ibadan — serving customers all over the world including Lagos, Oyo, Osun, nationwide Nigeria, and abroad with 30–45 minute OLED screen swaps, OEM batteries, flex bonding, screen baking, line & ink removal, and Face ID repair.',
    url: SITE_CONFIG.url,
    logo: SITE_CONFIG.logo,
    image: `${SITE_CONFIG.url}${SITE_CONFIG.ogImage}`,
    telephone: SITE_CONFIG.phone,
    priceRange: '₦₦',
    currenciesAccepted: 'NGN',
    paymentAccepted: 'Cash, Bank Transfer, POS Card',
    address: {
      '@type': 'PostalAddress',
      ...SITE_CONFIG.address,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: SITE_CONFIG.geo.latitude,
      longitude: SITE_CONFIG.geo.longitude,
    },
    hasMap: SITE_CONFIG.mapsUrl,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '09:00',
        closes: '18:00',
      },
    ],
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: SITE_CONFIG.ratingValue,
      reviewCount: SITE_CONFIG.reviewCount,
    },
    areaServed: [
      { '@type': 'Place', name: 'Mokola, Ibadan' },
      { '@type': 'City', name: 'Ibadan' },
      { '@type': 'State', name: 'Oyo State' },
      { '@type': 'State', name: 'Osun State' },
      { '@type': 'State', name: 'Ogun State' },
      { '@type': 'State', name: 'Lagos' },
      { '@type': 'Country', name: 'Nigeria' },
      { '@type': 'Place', name: 'Worldwide (International Mail-In Courier)' },
    ],
    knowsAbout: [
      'iPhone repair',
      'Samsung repair',
      'Android phone repair',
      'Gadget repair',
      'OLED screen replacement',
      'Phone battery replacement',
      'Display flex bonding & line removal',
      'Screen baking & ink removal',
      'Face ID repair',
      'iPad and tablet repair',
      'OEM phone repair parts',
      'Original OEM phone repair parts',
      'Phone accessories',
      'Original phone accessories',
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Phone & Gadget Repair Services',
      itemListElement: [
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'OLED & Incell Screen Replacement' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'OEM Battery Replacement' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Charging Port Repair' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Screen Baking & Ink Removal' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Display Flex Bonding & Line Removal' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Camera, Lens Glass & Face ID Repair' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Laser Back Glass & Housing Replacement' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Software Flashing & System Recovery' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Original Phone Accessories & OEM Repair Parts Sales' } },
      ],
    },
  }
}

export function buildWebSiteJsonLd() {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_CONFIG.url}/#website`,
    url: SITE_CONFIG.url,
    name: SITE_CONFIG.shortName,
    publisher: { '@id': `${SITE_CONFIG.url}/#organization` },
  }
}

export function buildFaqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  }
}

export function buildBreadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${SITE_CONFIG.url}${item.path}`,
    })),
  }
}

export function buildLocationServiceJsonLd(loc: LocationPageData) {
  return {
    '@type': 'Service',
    name: `Phone & Gadget Repair — ${loc.name}`,
    serviceType: 'Phone and Gadget Repair',
    provider: { '@id': `${SITE_CONFIG.url}/#organization` },
    areaServed: loc.areasCovered.map((area) => ({ '@type': 'Place', name: area })),
    description: loc.directAnswer,
    url: `${SITE_CONFIG.url}/locations/${loc.slug}`,
  }
}
