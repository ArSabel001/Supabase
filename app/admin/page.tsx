"use client"
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { getTodayOrders, updateOrderStatus } from '../../lib/db'
import { exportOrdersCsv, exportOrdersPdf } from '../../lib/export'
import { OrderWithGuestItems } from '../../lib/types'
import AdminOrderCard from '../../components/AdminOrderCard'

const ADMIN_TOKEN = 'SUPABASE_EVENT_2025'

export default function AdminPage(){
  const params = useSearchParams()
  const token = params.get('token')
  const [orders, setOrders] = useState<OrderWithGuestItems[]>([])
  const [isStaff, setIsStaff] = useState(false)
  const [genExcel, setGenExcel] = useState(false)
  const [genPdf, setGenPdf] = useState(false)

  async function refresh(){
    const data = await getTodayOrders()
    setOrders(data)
  }

  useEffect(() => { if (token===ADMIN_TOKEN) refresh() }, [token])
  useEffect(() => { setIsStaff(typeof window !== 'undefined' && localStorage.getItem('is_staff') === 'true') }, [])
  useEffect(() => { if (token!==ADMIN_TOKEN) return; const i = setInterval(refresh, 10000); return () => clearInterval(i) }, [token])

  const stats = useMemo(() => {
    const count = orders.length
    const total = orders.reduce((sum, o) => sum + o.order_items.reduce((s, it) => s + Number(it.unit_price) * it.quantity, 0), 0)
    const servedTotal = orders.filter(o => o.status==='served').reduce((sum, o) => sum + o.order_items.reduce((s, it) => s + Number(it.unit_price) * it.quantity, 0), 0)
    const placedTotal = orders.filter(o => o.status==='placed').reduce((sum, o) => sum + o.order_items.reduce((s, it) => s + Number(it.unit_price) * it.quantity, 0), 0)
    const byItem = new Map<string, number>()
    orders.forEach(o => o.order_items.forEach(it => byItem.set(it.menu_items.name, (byItem.get(it.menu_items.name) || 0) + it.quantity)))
    return { count, total, servedTotal, placedTotal, byItem }
  }, [orders])

  if (token !== ADMIN_TOKEN) return <div className="card">Acceso no autorizado</div>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="title">Pedidos del día</div>
          <div className="subtitle">Total pedidos: {stats.count} · Monto SERVED: ${stats.servedTotal.toFixed(2)} · Monto PLACED: ${stats.placedTotal.toFixed(2)}</div>
        </div>
        {isStaff ? (
          <div className="flex gap-2">
            <button className="btn btn-primary" onClick={async()=>{ try { setGenExcel(true); await exportOrdersCsv(orders) } finally { setGenExcel(false) } }}>{genExcel ? 'Generando…' : 'Exportar Excel'}</button>
            <button className="btn btn-secondary" onClick={async()=>{ try { setGenPdf(true); await exportOrdersPdf(orders) } finally { setGenPdf(false) } }}>{genPdf ? 'Generando…' : 'Exportar PDF'}</button>
          </div>
        ) : null}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {orders.map(o => (
          <AdminOrderCard key={o.id} order={o} onStatus={async (s)=>{ await updateOrderStatus(o.id, s); await refresh() }} />
        ))}
      </div>
      <div className="card space-y-2">
        <div className="title">Desglose por ítem</div>
        {[...stats.byItem.entries()].map(([name, qty]) => (
          <div key={name} className="flex justify-between">
            <div>{name}</div>
            <div>{qty}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
