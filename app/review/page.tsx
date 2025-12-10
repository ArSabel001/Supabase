"use client"
import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createOrder, getMenuItem, replaceOrderItems } from '../../lib/db'
import { MenuItem } from '../../lib/types'

export default function ReviewPage(){
  const params = useSearchParams()
  const router = useRouter()
  const [food, setFood] = useState<MenuItem | null>(null)
  const [drink, setDrink] = useState<MenuItem | null>(null)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)
  const guestName = typeof window !== 'undefined' ? localStorage.getItem('guest_name') || '' : ''
  const [isNormalGuest, setIsNormalGuest] = useState(() => {
    if (typeof window !== 'undefined'){
      const isHost = localStorage.getItem('is_host') === 'true'
      const isStaff = localStorage.getItem('is_staff') === 'true'
      return !(isHost || isStaff)
    }
    return true
  })

  useEffect(() => { (async () => {
    const fs = params.get('foods')
    const ds = params.get('drinks')
    const f = params.get('food')
    const d = params.get('drink')
    if (fs) {
      const ids = fs.split(',').filter(Boolean)
      const items = await Promise.all(ids.map(getMenuItem))
      setFood(items[0] || null)
      setDrink(items[1] || null)
      // Para múltiples, mostramos ambos bloques; el resto se verán en el resumen del pedido
    } else {
      if (f) setFood(await getMenuItem(f))
    }
    if (ds) {
      const ids = ds.split(',').filter(Boolean)
      const items = await Promise.all(ids.map(getMenuItem))
      setDrink(items[0] || null)
    } else {
      if (d) setDrink(await getMenuItem(d))
    }
    if (typeof window !== 'undefined'){
      const isHost = localStorage.getItem('is_host') === 'true'
      const isStaff = localStorage.getItem('is_staff') === 'true'
      setIsNormalGuest(!(isHost || isStaff))
    }
  })() }, [])

  async function handleConfirm(){
    setLoading(true)
    const guest_id = localStorage.getItem('guest_id') || ''
    const fs = params.get('foods')
    const ds = params.get('drinks')
    let items: { menu_item_id: string; quantity: number; unit_price: number }[] = []
    if (fs) {
      const ids = fs.split(',').filter(Boolean)
      const fetched = await Promise.all(ids.map(getMenuItem))
      items.push(...fetched.map(mi => ({ menu_item_id: mi.id, quantity: 1, unit_price: Number(mi.price) })))
    }
    if (ds) {
      const ids = ds.split(',').filter(Boolean)
      const fetched = await Promise.all(ids.map(getMenuItem))
      items.push(...fetched.map(mi => ({ menu_item_id: mi.id, quantity: 1, unit_price: Number(mi.price) })))
    }
    if (!fs && food) items.push({ menu_item_id: food.id, quantity: 1, unit_price: Number(food.price) })
    if (!ds && drink) items.push({ menu_item_id: drink.id, quantity: 1, unit_price: Number(drink.price) })
    const edit = params.get('edit')
    if (edit){
      await replaceOrderItems(edit, items)
      router.push('/mis-pedidos')
      return
    }
    const isHost = localStorage.getItem('is_host') === 'true'
    await createOrder(guest_id, comment.trim() || null, items, { isHost })
    router.push('/mis-pedidos')
  }

  return (
    <div className="space-y-4">
      <div className="title">Revisión de pedido</div>
      <div className="subtitle">{guestName}</div>
      {food ? <div className="card flex justify-between"><div>{food.name}</div>{!isNormalGuest ? <div className="font-bold">${Number(food.price).toFixed(2)}</div> : null}</div> : null}
      {drink ? <div className="card flex justify-between"><div>{drink.name}</div>{!isNormalGuest ? <div className="font-bold">${Number(drink.price).toFixed(2)}</div> : null}</div> : null}
      <textarea className="input" rows={3} placeholder="Comentario (opcional)" value={comment} onChange={(e)=>setComment(e.target.value)} />
      <div className="flex gap-2">
        <button className="bg-emerald-600 text-white px-4 py-2 rounded-lg" onClick={handleConfirm} disabled={loading || (!food && !drink)}>Confirmar pedido</button>
        <button
          className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg"
          onClick={() => {
            const qs = new URLSearchParams()
            const f = params.get('food')
            const d = params.get('drink')
            if (f) qs.set('food', f)
            if (d) qs.set('drink', d)
            router.push(`/menu?${qs.toString()}`)
          }}
        >Cancelar</button>
      </div>
    </div>
  )
}
