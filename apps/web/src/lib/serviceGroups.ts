import { PublicService } from './publicApi'

export interface ServiceGroup {
  id: string
  title: string
  subtitle: string
  services: PublicService[]
  minPrice: number
  totalModels: number
}

// Ordered carefully so specific parts (Back Glass, Camera Glass) match before Screen/Display
const GROUP_RULES: { id: string; title: string; subtitle: string; match: RegExp }[] = [
  {
    id: 'body',
    title: 'Back Glass & Housing',
    subtitle: 'Precision back glass replacements and full casing/housing swaps.',
    match: /back\s*glass|casing|housing|frame/i,
  },
  {
    id: 'camera',
    title: 'Camera, Face ID & Flashlight',
    subtitle: 'Camera modules, camera lens glass, camera message fixes, Face ID & flashlight.',
    match: /camera|face\s*id|flashlight/i,
  },
  {
    id: 'screen',
    title: 'Screen & Display',
    subtitle: 'OLED & Incell replacements, screen baking, flex bonding, line & ink removal.',
    match: /screen|display|flex\s*bonding|line\s*removal|ink\s*removal/i,
  },
  {
    id: 'battery',
    title: 'Battery & Charging',
    subtitle: 'Genuine battery replacements, battery swaps, boosting, charging ports & wireless.',
    match: /battery|charging|wireless/i,
  },
  {
    id: 'audio',
    title: 'Audio & Earpiece',
    subtitle: 'Earpiece speakers, earpiece flex cables, and sound restoration.',
    match: /earpiece|speaker|mic|audio/i,
  },
  {
    id: 'software',
    title: 'Software & Flashing',
    subtitle: 'Firmware flashing, system restore, and software troubleshooting.',
    match: /flash|software|unlock/i,
  },
]

const DISPLAY_ORDER = ['screen', 'battery', 'camera', 'body', 'audio', 'software', 'other']

export function getServiceStartingPrice(svc: PublicService): number {
  const positivePrices = (svc.priceRules || []).map((r) => r.price).filter((p) => Number.isFinite(p) && p > 0)
  if (positivePrices.length > 0) return Math.min(...positivePrices)
  return svc.basePrice > 0 ? svc.basePrice : 0
}

export function groupRealServices(services: PublicService[]): ServiceGroup[] {
  const buckets = new Map<string, { id: string; title: string; subtitle: string; services: PublicService[] }>()

  for (const svc of services) {
    const name = String(svc.name || '').trim()
    if (!name) continue

    // 1. Respect explicit non-generic category from Admin if set
    const rawCat = String(svc.category || '').trim()
    const isGenericCat = !rawCat || ['repair', 'general', 'other', 'uncategorized'].includes(rawCat.toLowerCase())
    const rule = GROUP_RULES.find((r) => (!isGenericCat && r.match.test(rawCat)) || r.match.test(name))

    const key = rule ? rule.id : (!isGenericCat ? rawCat.toLowerCase().replace(/\s+/g, '-') : 'other')
    const title = rule ? rule.title : (!isGenericCat ? rawCat : 'Specialized Repairs')
    const subtitle = rule ? rule.subtitle : 'Performed in-house by our certified Mokola workshop technicians.'

    if (!buckets.has(key)) {
      buckets.set(key, { id: key, title, subtitle, services: [] })
    }
    buckets.get(key)!.services.push(svc)
  }

  const orderedKeys = [
    ...DISPLAY_ORDER.filter((k) => buckets.has(k)),
    ...[...buckets.keys()].filter((k) => !DISPLAY_ORDER.includes(k)),
  ]

  return orderedKeys.map((k) => {
    const b = buckets.get(k)!
    const prices = b.services.map(getServiceStartingPrice).filter((p) => p > 0)
    const uniqueModels = new Set<string>()
    for (const s of b.services) {
      for (const r of s.priceRules || []) {
        if (r.model) uniqueModels.add(r.model)
      }
    }
    return {
      ...b,
      minPrice: prices.length > 0 ? Math.min(...prices) : 0,
      totalModels: uniqueModels.size,
    }
  })
}
