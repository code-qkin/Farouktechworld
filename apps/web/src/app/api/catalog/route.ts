import { NextRequest, NextResponse } from 'next/server'
import { getSnapshotIndex } from '@/lib/snapshotCache'

const CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type') || 'services'
  const { services, parts, categories } = getSnapshotIndex()

  if (type === 'services') {
    return NextResponse.json({ services, total: services.length }, { headers: CACHE_HEADERS })
  }

  // Store Parts & Accessories (paginated + filtered from pre-indexed cache)
  const search = (searchParams.get('search') || '').trim().toLowerCase()
  const category = (searchParams.get('category') || 'all').trim()
  const inStockOnly = searchParams.get('in_stock') === '1'
  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const perPage = Math.min(48, Math.max(6, Number(searchParams.get('per_page')) || 24))

  let filtered = parts
  if (category && category !== 'all') {
    const catLower = category.toLowerCase()
    filtered = filtered.filter((p) => p.category.toLowerCase() === catLower)
  }
  if (inStockOnly) {
    filtered = filtered.filter((p) => p.inStock)
  }
  if (search) {
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        p.category.toLowerCase().includes(search) ||
        p.model.toLowerCase().includes(search)
    )
  }

  const start = (page - 1) * perPage
  return NextResponse.json(
    {
      parts: filtered.slice(start, start + perPage),
      categories,
      total: filtered.length,
      page,
      perPage,
      lastPage: Math.max(1, Math.ceil(filtered.length / perPage)),
    },
    { headers: CACHE_HEADERS }
  )
}
