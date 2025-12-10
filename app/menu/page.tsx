"use client"
import { useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { getAvailableMenu, getMyOrders } from '../../lib/db'
import { MenuItem, OrderWithItems } from '../../lib/types'
import MenuSection from '../../components/MenuSection'
import Link from 'next/link'

export default function MenuPage(){
  const [items, setItems] = useState<MenuItem[]>([])
  const [selectedFoodIds, setSelectedFoodIds] = useState<string[]>([])
  const [selectedDrinkIds, setSelectedDrinkIds] = useState<string[]>([])
  const [isHost, setIsHost] = useState(false)
  const [isStaff, setIsStaff] = useState(false)
  const [loading, setLoading] = useState(false)
  const [guestName, setGuestName] = useState('')
  const [ordersCount, setOrdersCount] = useState(0)
  const [isFoodOpen, setIsFoodOpen] = useState(false)
  const [isDrinksOpen, setIsDrinksOpen] = useState(false)
  const router = useRouter()
  const params = useSearchParams()
  const editOrderId = params.get('edit')

  useEffect(() => { (async () => {
    const m = await getAvailableMenu()
    setItems(m)
    const name = typeof window !== 'undefined' ? (localStorage.getItem('guest_name') || '') : ''
    setGuestName(name)
    const guest_id = typeof window !== 'undefined' ? (localStorage.getItem('guest_id') || '') : ''
    const preFoods = params.get('foods')
    const preDrinks = params.get('drinks')
    if (preFoods) setSelectedFoodIds(preFoods.split(',').filter(Boolean))
    const preFood = params.get('food')
    if (preFood) setSelectedFoodIds([preFood])
    if (preDrinks) setSelectedDrinkIds(preDrinks.split(',').filter(Boolean))
    const preDrink = params.get('drink')
    if (preDrink) setSelectedDrinkIds([preDrink])
    setIsHost(typeof window !== 'undefined' && localStorage.getItem('is_host') === 'true')
    setIsStaff(typeof window !== 'undefined' && localStorage.getItem('is_staff') === 'true')
    if (guest_id){
      const orders = await getMyOrders(guest_id)
      setOrdersCount(orders.length)
      if (editOrderId){
        const target = orders.find(o => o.id === editOrderId)
        if (target){
          const foodsSel = target.order_items.filter(it => it.menu_items.category==='food').map(it => it.menu_item_id)
          const drinksSel = target.order_items.filter(it => it.menu_items.category==='drink').map(it => it.menu_item_id)
          setSelectedFoodIds(foodsSel)
          setSelectedDrinkIds(drinksSel)
        }
      }
    }
  })() }, [editOrderId, params])

  const foods = useMemo(() => items.filter(i => i.category==='food'), [items])
  const drinks = useMemo(() => items.filter(i => i.category==='drink'), [items])

  const foodGroups = useMemo(() => ([
    { title: 'Wraps', match: (n: string) => /wrap/i.test(n) },
    { title: 'Hamburguesas', match: (n: string) => /(hambur|burguer|burger)/i.test(n) },
    { title: 'Sánduches', match: (n: string) => /(s[áa]nduch|sanduch|sanduche)/i.test(n) },
    { title: 'Alitas', match: (n: string) => /alitas/i.test(n) },
  ]), [])

  const drinkGroups = useMemo(() => ([
    { title: 'Café', match: (n: string) => /caf[eé]/i.test(n) },
    { title: 'Limonadas', match: (n: string) => /limonada/i.test(n) },
    { title: 'Infusiones', match: (n: string) => /infusi[oó]n/i.test(n) },
    { title: 'Frozen y jugos', match: (n: string) => /(frozen|jugo)/i.test(n) },
    { title: 'Otros', match: (n: string) => /(agua|cola|fuze)/i.test(n) },
    { title: 'Cervezas', match: (n: string) => /(cerveza|club|corona)/i.test(n) },
  ]), [])

  function groupItems(source: MenuItem[], groups: { title: string; match: (n: string)=>boolean }[]){
    const used = new Set<string>()
    return groups.map(g => {
      const list = source.filter(i => !used.has(i.id) && g.match(i.name))
      list.forEach(i => used.add(i.id))
      return { title: g.title, items: list }
    })
  }

  function handleReview(){
    setLoading(true)
    const qs = new URLSearchParams()
    if (isHost) {
      if (selectedFoodIds.length) qs.set('foods', selectedFoodIds.join(','))
      if (selectedDrinkIds.length) qs.set('drinks', selectedDrinkIds.join(','))
    } else {
      if (selectedFoodIds[0]) qs.set('food', selectedFoodIds[0])
      if (selectedDrinkIds[0]) qs.set('drink', selectedDrinkIds[0])
    }
    if (editOrderId) qs.set('edit', editOrderId)
    router.push(`/review?${qs.toString()}`)
  }

  const canProceed = selectedFoodIds.length>0 || selectedDrinkIds.length>0

  const isNormalGuest = !isHost && !isStaff
  return (
    <div className="space-y-6">
      {guestName ? (
        <div className="space-y-1">
          <div className="title">Bienvenido, {guestName}</div>
          <div className="subtitle">¿Qué te gustaría ordenar?</div>
        </div>
      ) : null}
      <div className="space-y-4">
        <div className="space-y-3">
          <button
            className={`card w-full text-left text-lg font-semibold bg-white shadow-md border ${isFoodOpen ? 'ring-2 ring-brand' : ''}`}
            onClick={()=>setIsFoodOpen(v=>!v)}
          >
            Comida
          </button>
          {isFoodOpen ? (
            <div>
              {groupItems(foods, foodGroups).map(g => g.items.length ? (
                <div key={g.title} className="space-y-2">
                  <div className="mt-6 mb-2 text-xs font-semibold tracking-wide text-gray-500 uppercase">{g.title}</div>
                  <MenuSection
                    title={g.title}
                    items={g.items}
                    selectedIds={selectedFoodIds}
                    showPrice={!isNormalGuest}
                    onSelect={(id)=>setSelectedFoodIds(prev=>{
                      const exists = prev.includes(id)
                      if (exists) return prev.filter(x=>x!==id)
                      if (isHost) return [...prev, id]
                      return [id] // solo uno
                    })}
                  />
                </div>
              ) : null)}
            </div>
          ) : null}
        </div>
        <div className="space-y-3">
          <button
            className={`card w-full text-left text-lg font-semibold bg-white shadow-md border ${isDrinksOpen ? 'ring-2 ring-brand' : ''}`}
            onClick={()=>setIsDrinksOpen(v=>!v)}
          >
            Bebidas
          </button>
          {isDrinksOpen ? (
            <div>
              {groupItems(drinks, drinkGroups).map(g => g.items.length ? (
                <div key={g.title} className="space-y-2">
                  <div className="mt-6 mb-2 text-xs font-semibold tracking-wide text-gray-500 uppercase">{g.title}</div>
                  <MenuSection
                    title={g.title}
                    items={g.items}
                    selectedIds={selectedDrinkIds}
                    showPrice={!isNormalGuest}
                    onSelect={(id)=>setSelectedDrinkIds(prev=>{
                      const exists = prev.includes(id)
                      if (exists) return prev.filter(x=>x!==id)
                      if (isHost) return [...prev, id]
                      return [id]
                    })}
                  />
                </div>
              ) : null)}
            </div>
          ) : null}
        </div>
      </div>
      <div className="space-y-3">
        <button className="btn btn-primary" disabled={!canProceed || loading} onClick={handleReview}>Confirmar pedido</button>
        {ordersCount>0 ? (
          <div className="space-y-2">
            <div className="subtitle">Ya has realizado {ordersCount} pedido(s).</div>
            <Link href="/mis-pedidos" className="btn btn-secondary">Ver historial</Link>
          </div>
        ) : null}
      </div>
    </div>
  )
}
