import { OrderWithGuestItems } from '../lib/types'

type Props = { order: OrderWithGuestItems; onStatus: (s: 'in_progress'|'served') => void }

export default function AdminOrderCard({ order, onStatus }: Props){
  const total = order.order_items.reduce((sum, it) => sum + Number(it.unit_price) * it.quantity, 0)
  const isServed = order.status === 'served'
  return (
    <div className={`card space-y-3 ${isServed ? 'opacity-75' : ''}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="font-semibold">{order.guests?.name}</div>
          {order.guests?.is_host ? <span className="badge badge-blue">Anfitrión</span> : null}
        </div>
        <div className="subtitle">{new Date(order.created_at).toLocaleTimeString()}</div>
      </div>
      <div className={`badge ${order.status==='placed' ? 'badge-yellow' : order.status==='updated' ? 'badge-blue' : order.status==='in_progress' ? 'badge-purple' : 'badge-green'}`}>{order.status}</div>
      <div className={`space-y-2 ${isServed ? 'line-through text-gray-400' : ''}`}>
        {order.order_items.map(it => (
          <div key={it.id} className="flex justify-between">
            <div>{it.menu_items.name}</div>
            <div>x{it.quantity} · ${Number(it.unit_price).toFixed(2)}</div>
          </div>
        ))}
      </div>
      <div className={`font-bold text-green-700 ${isServed ? 'line-through text-gray-400' : ''}`}>Total: ${total.toFixed(2)}</div>
      <div className="flex gap-2">
        <button className="btn btn-secondary disabled:opacity-50 disabled:cursor-not-allowed" disabled={isServed} onClick={()=>onStatus('in_progress')}>Preparando</button>
        <button className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed" disabled={isServed} onClick={()=>onStatus('served')}>Servido</button>
      </div>
    </div>
  )
}
