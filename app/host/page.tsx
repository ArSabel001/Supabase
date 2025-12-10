"use client"
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { getTodayOrders } from '../../lib/db'
import { OrderWithGuestItems } from '../../lib/types'

const HOST_TOKEN = 'HOST_EVENT_2025'

export default function HostPage(){
  const params = useSearchParams()
  const token = params.get('token')
  const [orders, setOrders] = useState<OrderWithGuestItems[]>([])

  async function refresh(){
    const data = await getTodayOrders()
    setOrders(data)
  }

  useEffect(() => { if (token===HOST_TOKEN) refresh() }, [token])
  useEffect(() => { if (token!==HOST_TOKEN) return; const i = setInterval(refresh, 15000); return () => clearInterval(i) }, [token])

  const stats = useMemo(() => {
    const count = orders.length
    const total = orders.reduce((sum, o) => sum + o.order_items.reduce((s, it) => s + Number(it.unit_price) * it.quantity, 0), 0)
    const cat = { food: 0, drink: 0 }
    orders.forEach(o => o.order_items.forEach(it => { const c = it.menu_items.category; if (c==='food') cat.food += it.quantity; else cat.drink += it.quantity }))
    return { count, total, cat }
  }, [orders])

  if (token !== HOST_TOKEN) return <div className="card">Acceso no autorizado</div>

  return (
    <div className="space-y-4">
      <div className="title">Estadísticas del día</div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card">
          <div className="flex justify-between"><div>Total de pedidos</div><div className="font-bold">{stats.count}</div></div>
        </div>
        <div className="card">
          <div className="flex justify-between"><div>Total de consumo</div><div className="font-bold">${stats.total.toFixed(2)}</div></div>
        </div>
        <div className="card">
          <div className="flex justify-between"><div>Pedidos comida</div><div className="font-bold">{stats.cat.food}</div></div>
        </div>
        <div className="card">
          <div className="flex justify-between"><div>Pedidos bebida</div><div className="font-bold">{stats.cat.drink}</div></div>
        </div>
      </div>
    </div>
  )
}
