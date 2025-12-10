"use client"
import { useEffect, useState } from 'react'
import { OrderWithItems } from '../lib/types'

export default function OrderCard({ order }: { order: OrderWithItems }){
  const items = order.order_items
  const total = items.reduce((sum, it) => sum + Number(it.unit_price) * it.quantity, 0)
  const name = typeof window !== 'undefined' ? (localStorage.getItem('guest_name') || '') : ''
  const [isNormalGuest, setIsNormalGuest] = useState(() => {
    if (typeof window !== 'undefined'){
      const isHost = localStorage.getItem('is_host') === 'true'
      const isStaff = localStorage.getItem('is_staff') === 'true'
      return !(isHost || isStaff)
    }
    return true
  })
  useEffect(() => {
    if (typeof window !== 'undefined'){
      const isHost = localStorage.getItem('is_host') === 'true'
      const isStaff = localStorage.getItem('is_staff') === 'true'
      setIsNormalGuest(!(isHost || isStaff))
    }
  }, [])
  return (
    <div className="card space-y-3">
      <div className="flex items-center justify-between">
        <div className="subtitle">{new Date(order.created_at).toLocaleTimeString()}</div>
        <div className={`badge ${order.status==='placed' ? 'badge-yellow' : order.status==='updated' ? 'badge-blue' : order.status==='in_progress' ? 'badge-purple' : 'badge-green'}`}>{order.status}</div>
      </div>
      <div className="subtitle">{name ? `${name}, ¡qué gran elección! 😋` : '¡Qué gran elección! 😋'}</div>
      <div className="space-y-2">
        {items.map(it => (
          <div key={it.id} className="flex justify-between">
            <div>{it.menu_items.name}</div>
            <div>{isNormalGuest ? `x${it.quantity}` : `x${it.quantity} · $${Number(it.unit_price).toFixed(2)}`}</div>
          </div>
        ))}
      </div>
      {!isNormalGuest ? <div className="font-bold">Total: ${total.toFixed(2)}</div> : null}
      {order.comment ? <div className="subtitle">{order.comment}</div> : null}
    </div>
  )
}
