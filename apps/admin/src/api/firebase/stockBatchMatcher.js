/**
 * Shared v2 Stock Batch Matching & Name Cleaning Helpers
 * Ports StockBatchController::cleanPartName & matchPreview 1-to-1
 * for both Live Firebase (catalogOps.js) and Offline Mock (http.js).
 */

export function cleanPartName(name, model = null) {
  if (!name) return 'Part'
  let n = String(name).trim()

  if (model) {
    const m = String(model).trim()
    if (m) {
      if (n.toLowerCase().startsWith(m.toLowerCase())) {
        n = n.slice(m.length).trim()
      }
      if (n.length >= m.length && n.slice(-m.length).toLowerCase() === m.toLowerCase()) {
        n = n.slice(0, -m.length).trim()
      }
    }
  }

  const trailingPatterns = [
    /\s*-\s*(iphone|samsung|galaxy|redmi|tecno|series|i-watch|watch).*$/i,
    /\s*-\s*(xr|xs|xsmax|x|\d{1,2}).*$/i,
    /\s*\((iphone|samsung|galaxy|redmi|tecno|series|i-watch|watch).*?\)$/i,
  ]
  for (const pat of trailingPatterns) {
    const cleaned = n.replace(pat, '').trim()
    if (cleaned.length >= 2) n = cleaned
  }

  const leadingPatterns = [
    /^(iphone\s*(\d{1,2}\/\d{1,2}|\d{1,2})?\s*(pro\s*max|promax|pro|plus|mini|pm|p)?\s*[-:]?\s*)/i,
    /^(iphone\s*(xs\s*max|xs|xr|x)?\s*[-:]?\s*)/i,
    /^(iphone\s*[-:]?\s*)/i,
    /^(\d{1,2}\/\d{1,2}\s*[-:]?\s*)/i,
    /^(\d{1,2}\s*(pro\s*max|promax|pro|plus|mini|pm|p)?\s*[-:]?\s*)/i,
    /^(samsung\s+(galaxy\s+)?[a-z0-9\s+]+\s*-\s*)/i,
    /^(samsung\s+(galaxy\s+)?[a-z0-9\s+]+\s*)/i,
    /^(galaxy\s+[a-z0-9\s+]+\s*)/i,
    /^(samsung\s*)/i,
    /^(i-watch\s*-\s*)/i,
    /^(i-watch\s*)/i,
    /^(redmi\s+[a-z0-9\s+]+\s*)/i,
    /^(tecno\s+[a-z0-9\s+]+\s*)/i,
  ]
  for (const pat of leadingPatterns) {
    const cleaned = n.replace(pat, '').trim()
    if (cleaned.length >= 2) n = cleaned
  }

  const trimEdgeRe = new RegExp('^[\\-\\:\\u00B7/\\s]+|[\\-\\:\\u00B7/\\s]+$', 'g')
  n = n.replace(trimEdgeRe, '')
  return n ? n.charAt(0).toUpperCase() + n.slice(1) : String(name).trim()
}

function norm(s) {
  return String(s || '').trim().replace(/\s+/g, ' ').toLowerCase()
}

export function buildStockMatchPreview(rawItems = [], allInventory = []) {
  const previewItems = []
  let exactCount = 0
  let newCount = 0
  let totalCost = 0
  let totalRevenue = 0

  rawItems.forEach((row, index) => {
    const modelRaw = row.model ? String(row.model).trim() : ''
    const nameRaw = cleanPartName(row.name, modelRaw)
    const matchNameRaw = row.match_name ? cleanPartName(row.match_name, modelRaw) : nameRaw
    const variantRaw = row.variant ? String(row.variant).trim() : ''
    const categoryRaw = row.category ? String(row.category).trim() : 'General'
    const qty = Math.max(1, Math.round(Number(row.quantity) || 1))
    const cost = Math.max(0, Number(row.cost_price) || 0)
    const selling = Math.max(0, Number(row.selling_price) || 0)
    const lowStock = Math.max(0, Number(row.low_stock_threshold ?? 2))
    const renameSku = Boolean(row.rename_sku)

    const nameClean = norm(nameRaw)
    const matchNameClean = norm(matchNameRaw)
    const modelClean = norm(modelRaw)
    const variantClean = norm(variantRaw)

    const exact = allInventory.find((inv) => {
      const invRawName = norm(inv.name)
      const invModelRaw = inv.model || inv.device_model || ''
      const invCleanName = norm(cleanPartName(inv.name || '', invModelRaw))
      const invModel = norm(invModelRaw)
      const invVariant = norm(inv.variant || inv.color || '')

      const nameMatches =
        invCleanName === nameClean ||
        invCleanName === matchNameClean ||
        invRawName === nameClean ||
        invRawName === matchNameClean
      const modelMatches = invModel === modelClean
      const variantMatches = invVariant === variantClean
      return nameMatches && modelMatches && variantMatches
    })

    if (exact) {
      exactCount++
      const curStock = Number(exact.quantity) || 0
      const curSell = Number(exact.selling_price ?? exact.price) || 0
      const curCost = Number(exact.cost_price) || 0
      const effSelling = selling > 0 ? selling : (curSell > 0 ? curSell : Math.round(cost * 1.5))

      previewItems.push({
        index,
        status: 'exact_match',
        inventory_id: exact.id,
        name: nameRaw,
        match_name: matchNameRaw,
        model: exact.model || exact.device_model || modelRaw,
        variant: exact.variant || variantRaw,
        category: exact.category || categoryRaw,
        quantity: qty,
        current_stock: curStock,
        new_stock: curStock + qty,
        cost_price: cost,
        current_cost_price: curCost,
        selling_price: effSelling,
        current_selling_price: curSell,
        low_stock_threshold: exact.low_stock_threshold ?? exact.min_stock ?? lowStock,
        rename_sku: renameSku || nameClean !== norm(exact.name),
        matched_item: {
          id: exact.id,
          name: exact.name,
          model: exact.model || exact.device_model || '',
          variant: exact.variant || '',
          quantity: curStock,
          selling_price: curSell,
        },
      })
      totalCost += cost * qty
      totalRevenue += effSelling * qty
    } else {
      newCount++
      const suggestedSelling = selling > 0 ? selling : Math.round(cost * 1.5)
      previewItems.push({
        index,
        status: 'new_item',
        inventory_id: null,
        name: nameRaw,
        match_name: matchNameRaw,
        model: modelRaw,
        variant: variantRaw,
        category: categoryRaw,
        quantity: qty,
        current_stock: 0,
        new_stock: qty,
        cost_price: cost,
        current_cost_price: 0,
        selling_price: suggestedSelling,
        current_selling_price: 0,
        low_stock_threshold: lowStock,
        rename_sku: renameSku,
        matched_item: null,
      })
      totalCost += cost * qty
      totalRevenue += suggestedSelling * qty
    }
  })

  return {
    summary: {
      total_rows: rawItems.length,
      exact_matches: exactCount,
      fuzzy_matches: 0,
      new_items: newCount,
      total_cost: totalCost,
      total_revenue: totalRevenue,
    },
    items: previewItems,
  }
}
