import { NextRequest, NextResponse } from 'next/server'
import { getSnapshotIndex } from '@/lib/snapshotCache'

export async function GET(_req: NextRequest, context: { params: Promise<{ ticketId: string }> }) {
  const { ticketId } = await context.params
  const key = decodeURIComponent(ticketId || '').trim().toUpperCase()
  if (!key) return NextResponse.json({ ticket: null }, { status: 404 })

  const { ordersByTicket } = getSnapshotIndex()
  const match = ordersByTicket.get(key)
  if (!match) return NextResponse.json({ ticket: null }, { status: 404 })

  const firstItem = Array.isArray(match.items) && match.items.length > 0 ? match.items[0] : null
  const steps = (match.items || []).flatMap((it: any) =>
    (it.services || []).map((s: any) => ({
      label: s.service_name || s.service || 'Repair Task',
      status: s.status || 'Pending',
    }))
  )

  return NextResponse.json({
    ticket: {
      ticketId: match.ticket_id || match.ticketId || key,
      device: firstItem?.device_model || firstItem?.deviceModel || firstItem?.name || 'Device',
      customer: match.customer?.name || match.customer_name || 'Customer',
      status: match.status || 'In Progress',
      paymentStatus: match.payment_status || match.paymentStatus || 'Unpaid',
      totalCost: Number(match.total_cost ?? match.totalCost ?? 0),
      amountPaid: Number(match.amount_paid ?? match.amountPaid ?? 0),
      balance: Number(match.balance ?? 0),
      updatedAt: match.created_at ? new Date(match.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recently',
      steps: steps.length > 0 ? steps : [{ label: 'Diagnostics & Repair', status: match.status || 'Pending' }],
    },
  })
}
