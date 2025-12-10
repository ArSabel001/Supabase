"use client"
import { useEffect, useMemo, useState } from 'react'
import { getLatestFeedbackForOrder, getMyOrders, submitFeedback } from '../../lib/db'
import { OrderWithItems } from '../../lib/types'
import OrderCard from '../../components/OrderCard'
import RatingStars from '../../components/RatingStars'
import Link from 'next/link'

export default function MyOrdersPage(){
  const [orders, setOrders] = useState<OrderWithItems[]>([])
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [thanks, setThanks] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => { setReady(true) }, [])
  useEffect(() => { (async () => {
    const guest_id = localStorage.getItem('guest_id') || ''
    const data = await getMyOrders(guest_id)
    setOrders(data)
  })() }, [])

  const latest = useMemo(() => orders[0], [orders])
  const nowOkToEdit = useMemo(() => {
    if (!latest) return false
    if (latest.status==='served') return false
    const isHost = typeof window !== 'undefined' ? (localStorage.getItem('is_host') === 'true') : false
    const isStaff = typeof window !== 'undefined' ? (localStorage.getItem('is_staff') === 'true') : false
    if (isHost || isStaff) return true
    if (latest.status==='updated') return false // solo una actualización permitida para invitados normales
    if (!latest.can_edit_until) return false
    return new Date() <= new Date(latest.can_edit_until)
  }, [latest])

  useEffect(() => { (async () => {
    if (!latest || latest.status!=='served') return
    const fb = await getLatestFeedbackForOrder(latest.id)
    setThanks(!!fb)
  })() }, [latest])

  async function sendFeedback(){
    if (!rating) return
    const guest_id = localStorage.getItem('guest_id') || ''
    await submitFeedback(guest_id, latest!.id, rating, comment.trim() || null)
    setThanks(true)
  }

  if (!ready) return <div />
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="title">Mis pedidos</div>
        <Link href="/menu" className="btn btn-primary">Hacer otro pedido</Link>
      </div>
      {orders.length === 0 ? (
        <div className="card space-y-2">
          <div className="subtitle">No te preocupes, ¡puedes empezar a hacer tu primer pedido ahora!</div>
          <Link href="/menu" className="btn btn-primary">Ir al menú</Link>
        </div>
      ) : null}
      {orders.map(o => <OrderCard key={o.id} order={o} />)}
      {latest && nowOkToEdit ? (
        <Link href={`/menu?edit=${latest.id}`} className="btn btn-secondary">Cambiar mi elección</Link>
      ) : null}
      {latest && latest.status==='served' && !thanks ? (
        <div className="card space-y-3">
          <div className="title">¿Te gustó la comida?</div>
          <RatingStars value={rating} onChange={setRating} />
          <textarea className="input" rows={3} placeholder="Comentario (opcional)" value={comment} onChange={(e)=>setComment(e.target.value)} />
          <button className="btn btn-primary" disabled={!rating} onClick={sendFeedback}>Enviar</button>
        </div>
      ) : null}
      {thanks ? <div className="card">Gracias por tu opinión</div> : null}
    </div>
  )
}
