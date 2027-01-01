// Smart Spreadsheet & Supplier Proforma Invoice Parser
// Handles:
//  1) Chinese / international supplier Proforma Invoices (metadata header rows,
//     merged section banners like BATTERY / BACK COVER / iphone housing,
//     Description of goods + Quality + QTY + Unit price/RMB, Freight/Total/Bank footers)
//  2) Legacy supplier PI format (Item | Model | Product | Unit Price | Qty | ... | Breakdown)
//  3) Standard CSV / Excel inventory sheets (Name | Model | Variant | Category | Qty | Cost | Selling)

export const CANONICAL_CATEGORY_MAP = {
  'screen': 'Screens',
  'screens': 'Screens',
  'lcd': 'Screens',
  'oled': 'Screens',
  'display': 'Screens',
  'battery': 'Batteries',
  'batteries': 'Batteries',
  'cut battries': 'Batteries',
  'camera': 'Cameras',
  'cameras': 'Cameras',
  'accessory': 'Accessories',
  'accessories': 'Accessories',
  'charger': 'Accessories',
  'e-sim housing': 'Housing',
  'iphone housing': 'Housing',
  'casing': 'Housing',
  'housing': 'Housing',
  'back glass': 'Back glass',
  'backglass': 'Back glass',
  'back cover': 'Back glass',
  'battery cover': 'Back glass',
  'speaker': 'Speaker',
  'audio': 'Speaker',
  'i-watch': 'Watch',
  'watch': 'Watch',
  'touch': 'Touch',
  'glass': 'Glass',
  'frame': 'Frame',
  'tags': 'Tags',
  'charging port': 'Charging Port',
  'charging': 'Charging Port',
  'wireless': 'Wireless',
  'flashlight': 'Flashlight',
}

export function normalizeCategory(cat) {
  if (!cat) return 'General'
  const key = String(cat).trim().toLowerCase().replace(/\s+/g, ' ')
  return CANONICAL_CATEGORY_MAP[key] || String(cat).trim()
}

export function detectCategory(name) {
  const n = String(name || '').toLowerCase()
  if (n.includes('backglass') || n.includes('back glass') || n.includes('back cover') || n.includes('battery cover')) return 'Back glass'
  if (n.includes('housing') || n.includes('casing') || n.includes('frame')) return 'Housing'
  if (n.includes('screen') || n.includes('display') || n.includes('oled') || n.includes('incell') || n.includes('touch') || n.includes('oca')) return 'Screens'
  if (n.includes('battery') || n.includes('capacity')) return 'Batteries'
  if (n.includes('camera') || n.includes('lens')) return 'Cameras'
  if (n.includes('charging') || n.includes('port') || n.includes('flex')) return 'Charging Port'
  if (n.includes('speaker') || n.includes('earpiece') || n.includes('audio') || n.includes('mic')) return 'Speaker'
  if (n.includes('case') || n.includes('tempered') || n.includes('protector') || n.includes('cable') || n.includes('charger')) return 'Accessories'
  return 'General'
}

function titleCaseVariant(str) {
  return String(str || '')
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ')
}

/**
 * Extracts a normalized device model AND trailing color/variant from strings like:
 *  - "14 Midnight" -> { model: "iPhone 14", variant: "Midnight" }
 *  - "14 PLUS  Midnight" -> { model: "iPhone 14 Plus", variant: "Midnight" }
 *  - "15promax  Natural" -> { model: "iPhone 15 Pro Max", variant: "Natural" }
 *  - "16plus PINK" -> { model: "iPhone 16 Plus", variant: "Pink" }
 *  - "17 AIR black" -> { model: "iPhone 17 Air", variant: "Black" }
 *  - "17pro ORANGE" -> { model: "iPhone 17 Pro", variant: "Orange" }
 *  - "17P SILVER" -> { model: "iPhone 17 Pro", variant: "Silver" }
 *  - "17 PM SILVER" -> { model: "iPhone 17 Pro Max", variant: "Silver" }
 *  - "17 Mist Blue" -> { model: "iPhone 17", variant: "Mist Blue" }
 *  - "13 MINI" -> { model: "iPhone 13 mini", variant: "" }
 *  - "XR" -> { model: "iPhone XR", variant: "" }
 *  - "XS MAX" -> { model: "iPhone XS Max", variant: "" }
 */
export function extractModelAndVariant(raw) {
  const s = String(raw || '').trim().replace(/\s+/g, ' ')
  if (!s) return { model: '', variant: '' }

  // Match optional leading "iPhone" + series number (6..19) + optional tier (pro max / pro / plus / mini / air / pm / p)
  const numRe = /^(?:iphone\s*)?(1[1-9]|[6-9])\s*(pro\s*max|promax|pmax|pm|pro|plus|\+|mini|air|p)?(?:\b|(?=\s)|$)\s*(.*)$/i
  const numMatch = s.match(numRe)
  if (numMatch) {
    const gen = numMatch[1]
    const tierRaw = (numMatch[2] || '').toLowerCase().replace(/\s+/g, '')
    const rest = (numMatch[3] || '').trim()

    let tier = ''
    if (tierRaw === 'promax' || tierRaw === 'pmax' || tierRaw === 'pm') tier = 'Pro Max'
    else if (tierRaw === 'pro' || tierRaw === 'p') tier = 'Pro'
    else if (tierRaw === 'plus' || tierRaw === '+') tier = 'Plus'
    else if (tierRaw === 'mini') tier = 'mini'
    else if (tierRaw === 'air') tier = 'Air'

    const model = `iPhone ${gen}${tier ? ' ' + tier : ''}`
    return { model, variant: rest ? titleCaseVariant(rest) : '' }
  }

  // Match X / XR / XS / XS Max
  const xRe = /^(?:iphone\s*)?(xs\s*max|xsmax|xsm|xs|xr|x)(?:\b|(?=\s)|$)\s*(.*)$/i
  const xMatch = s.match(xRe)
  if (xMatch) {
    const token = xMatch[1].toLowerCase().replace(/\s+/g, '')
    const rest = (xMatch[2] || '').trim()
    let model = 'iPhone X'
    if (token === 'xsmax' || token === 'xsm') model = 'iPhone XS Max'
    else if (token === 'xs') model = 'iPhone XS'
    else if (token === 'xr') model = 'iPhone XR'
    return { model, variant: rest ? titleCaseVariant(rest) : '' }
  }

  return { model: s, variant: '' }
}

export function cleanPartName(name, model = '') {
  if (!name) return 'Part'
  let n = String(name).trim()

  if (model) {
    const m = String(model).trim()
    if (m) {
      if (n.toLowerCase().startsWith(m.toLowerCase())) {
        n = n.substring(m.length).trim()
      }
      if (n.toLowerCase().endsWith(m.toLowerCase())) {
        n = n.substring(0, n.length - m.length).trim()
      }
    }
  }

  const trailingPatterns = [
    new RegExp('\\s*-\\s*(iphone|samsung|galaxy|redmi|tecno|series|i-watch|watch).*$', 'i'),
    new RegExp('\\s*-\\s*(xr|xs|xsmax|x|\\d{1,2}).*$', 'i'),
    new RegExp('\\s*\\((iphone|samsung|galaxy|redmi|tecno|series|i-watch|watch).*?\\)$', 'i'),
  ]
  for (const p of trailingPatterns) {
    const cleaned = n.replace(p, '').trim()
    if (cleaned && cleaned.length >= 2) n = cleaned
  }

  const leadingPatterns = [
    new RegExp('^(iphone\\s*(\\d{1,2}\\/\\d{1,2}|\\d{1,2})?\\s*(pro\\s*max|promax|pro|plus|mini|pm|p)?\\s*[-:]?\\s*)', 'i'),
    new RegExp('^(iphone\\s*(xs\\s*max|xs|xr|x)?\\s*[-:]?\\s*)', 'i'),
    new RegExp('^(\\d{1,2}\\/\\d{1,2}\\s*[-:]?\\s*)', 'i'),
    new RegExp('^(\\d{1,2}\\s*(pro\\s*max|promax|pro|plus|mini|pm|p)?\\s*[-:]?\\s*)', 'i'),
    new RegExp('^(samsung\\s+(galaxy\\s+)?[a-z0-9\\s\\+]+\\s*-\\s*)', 'i'),
    new RegExp('^(samsung\\s+(galaxy\\s+)?[a-z0-9\\s\\+]+\\s*)', 'i'),
    new RegExp('^(galaxy\\s+[a-z0-9\\s\\+]+\\s*)', 'i'),
    new RegExp('^(samsung\\s*)', 'i'),
    new RegExp('^(i-watch\\s*-\\s*)', 'i'),
    new RegExp('^(i-watch\\s*)', 'i'),
    new RegExp('^(redmi\\s+[a-z0-9\\s\\+]+\\s*)', 'i'),
    new RegExp('^(tecno\\s+[a-z0-9\\s\\+]+\\s*)', 'i'),
  ]
  for (const p of leadingPatterns) {
    const cleaned = n.replace(p, '').trim()
    if (cleaned && cleaned.length >= 2) n = cleaned
  }

  while (n.length > 0 && (n[0] === '-' || n[0] === ':' || n[0] === '·' || n[0] === '/' || n[0] === ' ')) {
    n = n.substring(1).trim()
  }
  while (n.length > 0 && (n[n.length - 1] === '-' || n[n.length - 1] === ':' || n[n.length - 1] === '·' || n[n.length - 1] === '/' || n[n.length - 1] === ' ')) {
    n = n.substring(0, n.length - 1).trim()
  }

  return n ? n.charAt(0).toUpperCase() + n.slice(1) : String(name).trim()
}

function detectCurrencyFromText(text) {
  const s = String(text || '').toLowerCase()
  if (s.includes('rmb') || s.includes('cny') || s.includes('¥') || s.includes('yuan')) return 'RMB'
  if (s.includes('usd') || s.includes('$') || s.includes('us$')) return 'USD'
  if (s.includes('eur') || s.includes('€')) return 'EUR'
  if (s.includes('gbp') || s.includes('£')) return 'GBP'
  if (s.includes('ngn') || s.includes('₦') || s.includes('naira')) return 'NGN'
  return null
}

function parseDateValue(raw) {
  const s = String(raw || '').trim()
  if (!s) return ''
  // 2026-12-22
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s
  // 22.12.2026 or 22/12/2026 or 22-12-2026
  const dmy = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/)
  if (dmy) {
    const d = Number(dmy[1])
    const m = Number(dmy[2])
    const y = Number(dmy[3])
    // If first part > 12 it's definitely DD.MM.YYYY
    if (d > 12 || m <= 12) {
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    }
    return `${y}-${String(d).padStart(2, '0')}-${String(m).padStart(2, '0')}`
  }
  return ''
}

function parseNumber(val) {
  if (typeof val === 'number') return Number.isFinite(val) ? val : NaN
  const cleaned = String(val ?? '').replace(/[₦$¥€£,\s]/g, '').trim()
  if (!cleaned) return NaN
  const n = Number(cleaned)
  return Number.isFinite(n) ? n : NaN
}

function findHeaderRowIndex(rows) {
  const maxScan = Math.min(rows.length, 30)
  let bestIdx = 0
  let bestScore = -1

  for (let i = 0; i < maxScan; i++) {
    const cells = (rows[i] || []).map((c) => String(c ?? '').trim().toLowerCase())
    const nonEmpty = cells.filter(Boolean)
    if (nonEmpty.length < 2) continue

    let score = 0
    for (const c of cells) {
      if (!c) continue
      if (/^(no\.?|#|s\/n|sn|item)$/.test(c)) score += 1
      if (/(description|goods|product|item name|^name$)/.test(c)) score += 3
      if (/(quality|spec|grade|type|category|model|device)/.test(c)) score += 2
      if (/(^qty$|quantity|pcs|count)/.test(c)) score += 3
      if (/(unit\s*price|unitprice|cost|buying\s*price|price\/|rate)/.test(c)) score += 3
      if (/(total|amount|account)/.test(c)) score += 1
    }

    if (score > bestScore) {
      bestScore = score
      bestIdx = i
    }
  }

  return bestScore >= 4 ? bestIdx : 0
}

function isFooterOrNoiseRow(cells) {
  const joined = cells.map((c) => String(c ?? '').trim()).join(' ').toLowerCase()
  if (!joined.trim()) return true
  if (
    /\b(grand\s*total|sub\s*total|subtotal|freight|shipping\s*fee|balance for last order|final payment amount|account number|account name|swift|bic code|bank name|bank address|branch code|beneficiary)\b/.test(joined)
  ) {
    return true
  }
  // Standalone "Total" label in any column
  if (cells.some((c) => /^total\s*:?$/i.test(String(c ?? '').trim()))) return true
  return false
}

function isSectionBannerRow(cells, qtyIdx, costIdx) {
  const nonEmpty = cells.map((c) => String(c ?? '').trim()).filter(Boolean)
  if (!nonEmpty.length) return null

  const uniqueTexts = [...new Set(nonEmpty.map((t) => t.toLowerCase()))]
  const qtyVal = qtyIdx !== -1 ? parseNumber(cells[qtyIdx]) : NaN
  const costVal = costIdx !== -1 ? parseNumber(cells[costIdx]) : NaN
  const hasNumbers = (Number.isFinite(qtyVal) && qtyVal > 0) || (Number.isFinite(costVal) && costVal > 0)

  // Merged row (e.g. A14:F14 = "BATTERY") repeats the same string across cells, OR has only 1 cell and no qty/cost
  if (!hasNumbers && uniqueTexts.length === 1) {
    const label = nonEmpty[0]
    if (label.length >= 2 && label.length <= 50 && !/^\d+$/.test(label)) {
      return label
    }
  }
  return null
}

/**
 * Parse a 2D array of spreadsheet cell values into structured batch rows + detected metadata.
 *
 * @param {Array<Array<any>>} rows
 * @param {{ splitVariants?: boolean }} options
 * @returns {{
 *   items: Array<object>,
 *   detectedCurrency: string | null,
 *   detectedSupplier: string,
 *   detectedDate: string,
 *   headerRowIndex: number,
 *   format: 'supplier_pi' | 'legacy_pi' | 'standard'
 * }}
 */
export function parseStockSpreadsheetRows(rows, options = {}) {
  const splitVariants = options.splitVariants !== false
  if (!Array.isArray(rows) || rows.length < 2) {
    return { items: [], detectedCurrency: null, detectedSupplier: '', detectedDate: '', headerRowIndex: 0, format: 'standard' }
  }

  const headerRowIndex = findHeaderRowIndex(rows)
  const headerRow = (rows[headerRowIndex] || []).map((h) => String(h ?? '').trim().toLowerCase())

  // ── Extract Supplier & Date from metadata rows above the table header ──────
  let detectedSupplier = ''
  let detectedDate = ''
  let metadataCurrency = null

  for (let i = 0; i < headerRowIndex; i++) {
    const r = rows[i] || []
    for (let c = 0; c < r.length; c++) {
      const val = String(r[c] ?? '').trim()
      const lower = val.toLowerCase()
      if (!val) continue

      if (!detectedSupplier && lower === 'company') {
        const nextVal = String(r[c + 1] ?? '').trim()
        if (nextVal && nextVal.toLowerCase() !== 'mobile') detectedSupplier = nextVal
      }
      if (!detectedDate && lower === 'date') {
        for (let k = c + 1; k < r.length; k++) {
          const parsed = parseDateValue(r[k])
          if (parsed) { detectedDate = parsed; break }
        }
      }
      if (!metadataCurrency && lower === 'currency') {
        for (let k = c + 1; k < r.length; k++) {
          const cur = detectCurrencyFromText(r[k])
          if (cur) { metadataCurrency = cur; break }
        }
      }
    }
  }
  // Fallback supplier from Row 0 if it looks like a company title
  if (!detectedSupplier && headerRowIndex > 0) {
    const row0First = String((rows[0] || []).find((v) => String(v ?? '').trim()) || '').trim()
    if (row0First && !/proforma|invoice/i.test(row0First) && row0First.length <= 80) {
      detectedSupplier = row0First
    }
  }

  // ── Detect Currency: Table Header takes priority over Metadata rows ────────
  const headerCurrency = detectCurrencyFromText(headerRow.join(' '))
  let detectedCurrency = headerCurrency || metadataCurrency || null

  // ── Determine Format & Column Indices ──────────────────────────────────────
  const isLegacyPI =
    headerRow.includes('item') &&
    headerRow.includes('product') &&
    (headerRow.includes('unit price') || headerRow.includes('unitprice'))

  const descIdx = headerRow.findIndex((h) =>
    h === 'description of goods' || h === 'description' || h === 'goods' || h === 'goods description'
  )
  const qualityIdx = headerRow.findIndex((h) =>
    h === 'quality' || h === 'grade' || h === 'specification' || h === 'spec'
  )
  const qtyIdx = headerRow.findIndex((h) =>
    h === 'qty' || h === 'quantity' || h === 'pcs' || h === 'count' || h.startsWith('qty')
  )
  const costIdx = headerRow.findIndex((h) =>
    h.includes('unit price') || h.includes('unitprice') || h === 'cost_price' || h === 'cost' || h === 'buying price' || h === 'rate' || h.startsWith('price/')
  )

  const isSupplierPI = !isLegacyPI && descIdx !== -1 && qualityIdx !== -1 && qtyIdx !== -1 && costIdx !== -1

  // Secondary currency scan from data rows if still undetected
  if (!detectedCurrency) {
    for (let ri = headerRowIndex + 1; ri < Math.min(rows.length, headerRowIndex + 15); ri++) {
      const cur = detectCurrencyFromText((rows[ri] || []).map((c) => String(c ?? '')).join(' '))
      if (cur) { detectedCurrency = cur; break }
    }
  }
  if (!detectedCurrency && isLegacyPI) {
    detectedCurrency = 'USD'
  }

  const parsed = []
  let currentProduct = ''
  let currentSectionCategory = ''

  for (let i = headerRowIndex + 1; i < rows.length; i++) {
    const r = rows[i]
    if (!r || !r.length) continue
    if (isFooterOrNoiseRow(r)) continue

    // Check for merged/section category banner rows (e.g. BATTERY, BACK COVER, iphone housing)
    const banner = isSectionBannerRow(r, qtyIdx, costIdx)
    if (banner) {
      currentSectionCategory = normalizeCategory(banner)
      continue
    }

    if (isSupplierPI) {
      const rawDesc = String(r[descIdx] ?? '').trim()
      const rawQuality = String(r[qualityIdx] ?? '').trim()
      const qty = parseNumber(r[qtyIdx])
      const cost = parseNumber(r[costIdx])

      if (!rawDesc && !rawQuality) continue
      if (!Number.isFinite(qty) || qty <= 0) continue

      const { model, variant } = extractModelAndVariant(rawDesc)
      const rawPartName = rawQuality || currentSectionCategory || rawDesc
      const name = cleanPartName(rawPartName, model)
      const category = currentSectionCategory || detectCategory(`${rawQuality} ${rawDesc}`)

      parsed.push({
        name,
        model,
        variant,
        category,
        quantity: Math.round(qty),
        cost_price: Number.isFinite(cost) && cost >= 0 ? cost : 0,
        selling_price: '',
        low_stock_threshold: 2,
      })
    } else if (isLegacyPI) {
      const rawModel = r[1]
      const rawProduct = r[2]
      const rawCost = r[3]
      const rawQty = r[4]
      const rawBreakdown = r[6]

      if (!rawModel && !rawProduct && !rawCost && !rawQty) continue
      if (rawProduct && String(rawProduct).trim()) {
        currentProduct = String(rawProduct).trim()
      }

      const { model, variant: descVariant } = extractModelAndVariant(rawModel)
      const name = cleanPartName(currentProduct || 'Part', model)
      const category = currentSectionCategory || detectCategory(name)
      const cost = parseNumber(rawCost) || 0
      const totalQty = parseNumber(rawQty) || 1

      if (splitVariants && rawBreakdown && String(rawBreakdown).trim()) {
        const lines = String(rawBreakdown).split('\n').map((l) => l.trim()).filter(Boolean)
        let splitAdded = false
        for (const line of lines) {
          const match = line.match(/^([A-Za-z\s]+)\s+(\d+)$/)
          if (match) {
            parsed.push({
              name,
              model,
              variant: titleCaseVariant(match[1]),
              category,
              quantity: Number(match[2]) || 1,
              cost_price: cost,
              selling_price: '',
              low_stock_threshold: 2,
            })
            splitAdded = true
          }
        }
        if (!splitAdded) {
          parsed.push({
            name,
            model,
            variant: String(rawBreakdown).trim(),
            category,
            quantity: totalQty,
            cost_price: cost,
            selling_price: '',
            low_stock_threshold: 2,
          })
        }
      } else {
        parsed.push({
          name,
          model,
          variant: rawBreakdown ? String(rawBreakdown).trim() : descVariant,
          category,
          quantity: totalQty,
          cost_price: cost,
          selling_price: '',
          low_stock_threshold: 2,
        })
      }
    } else {
      // Standard Sheet format
      const nameIdx = headerRow.findIndex((h) =>
        h === 'name' || h === 'item name' || h === 'product' || h === 'description' || h === 'description of goods'
      )
      const modelIdx = headerRow.findIndex((h) => h === 'model' || h === 'device' || h === 'device model')
      const variantIdx = headerRow.findIndex((h) => h === 'variant' || h === 'color' || h === 'color/variant')
      const catIdx = headerRow.findIndex((h) => h === 'category' || h === 'type')
      const subcatIdx = headerRow.findIndex((h) => h === 'subcategory' || h === 'sub_category' || h === 'sub category' || h === 'sub-category')
      const sellIdx = headerRow.findIndex((h) =>
        h === 'selling_price' || h === 'price' || h === 'selling' || h === 'retail price'
      )

      const rawName = nameIdx !== -1 ? r[nameIdx] : r[0]
      if (!rawName || !String(rawName).trim()) continue

      const rawModelVal = modelIdx !== -1 ? r[modelIdx] : ''
      const { model, variant: extractedVar } = extractModelAndVariant(rawModelVal)
      const name = cleanPartName(String(rawName).trim(), model)
      const variant = variantIdx !== -1 ? String(r[variantIdx] ?? '').trim() : extractedVar
      const category = catIdx !== -1
        ? normalizeCategory(String(r[catIdx] ?? '').trim() || currentSectionCategory || detectCategory(name))
        : (currentSectionCategory || detectCategory(name))
      const subcategory = subcatIdx !== -1 ? String(r[subcatIdx] ?? '').trim() : ''
      const qtyVal = qtyIdx !== -1 ? parseNumber(r[qtyIdx]) : 1
      const costVal = costIdx !== -1 ? parseNumber(r[costIdx]) : 0
      const sellVal = sellIdx !== -1 ? parseNumber(r[sellIdx]) : NaN

      // Skip rows where qty is explicitly present in sheet but invalid/zero
      if (qtyIdx !== -1 && (!Number.isFinite(qtyVal) || qtyVal <= 0)) continue

      parsed.push({
        name,
        model,
        variant,
        category,
        subcategory,
        quantity: Number.isFinite(qtyVal) && qtyVal > 0 ? Math.round(qtyVal) : 1,
        cost_price: Number.isFinite(costVal) && costVal >= 0 ? costVal : 0,
        selling_price: Number.isFinite(sellVal) && sellVal >= 0 ? sellVal : '',
        low_stock_threshold: 2,
      })
    }
  }

  return {
    items: parsed,
    detectedCurrency,
    detectedSupplier,
    detectedDate,
    headerRowIndex,
    format: isSupplierPI ? 'supplier_pi' : isLegacyPI ? 'legacy_pi' : 'standard',
  }
}
