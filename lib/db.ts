import { getSupabase } from './supabaseClient'
import type { Guest, MenuItem, Order, OrderItem, Feedback, OrderWithItems, OrderWithGuestItems } from './types'

export async function upsertGuest(name: string){
  const existingId = typeof window !== 'undefined' ? localStorage.getItem('guest_id') : null
  if (existingId){
    const supabase = getSupabase()
    await supabase.from('guests').update({ name }).eq('id', existingId)
    return { id: existingId, name }
  }
  const supabase = getSupabase()
  const { data, error } = await supabase.from('guests').insert({ name }).select('id, name').single()
  if (error) throw error
  return data as Pick<Guest,'id'|'name'>
}

export async function getAvailableMenu(){
  const supabase = getSupabase()
  const { data, error } = await supabase.from('menu_items').select('*').eq('is_available', true).order('name')
  if (error) throw error
  return data as MenuItem[]
}

export async function getMenuItem(id: string){
  const supabase = getSupabase()
  const { data, error } = await supabase.from('menu_items').select('*').eq('id', id).single()
  if (error) throw error
  return data as MenuItem
}

export async function createOrder(guest_id: string, comment: string | null, items: { menu_item_id: string; quantity: number; unit_price: number }[], opts?: { isHost?: boolean }){
  const can_edit_until = opts?.isHost ? null : new Date(Date.now() + 5*60*1000).toISOString()
  const supabase = getSupabase()
  const { data: order, error: e1 } = await supabase.from('orders').insert({ guest_id, status: 'placed', comment, can_edit_until }).select('*').single()
  if (e1) throw e1
  if (items.length){
    const payload = items.map(i => ({ ...i, order_id: order.id }))
    const { error: e2 } = await supabase.from('order_items').insert(payload)
    if (e2) throw e2
  }
  return order as Order
}

export async function replaceOrderItems(order_id: string, items: { menu_item_id: string; quantity: number; unit_price: number }[]){
  const supabase = getSupabase()
  const { error: delErr } = await supabase.from('order_items').delete().eq('order_id', order_id)
  if (delErr) throw delErr
  if (items.length){
    const payload = items.map(i => ({ ...i, order_id }))
    const { error } = await supabase.from('order_items').insert(payload)
    if (error) throw error
  }
  const { error: updErr } = await supabase.from('orders').update({ status: 'updated', updated_at: new Date().toISOString() }).eq('id', order_id)
  if (updErr) throw updErr
}

export async function getMyOrders(guest_id: string){
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*, menu_items(*))')
    .eq('guest_id', guest_id)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as OrderWithItems[]
}

export async function getLatestFeedbackForOrder(order_id: string){
  const supabase = getSupabase()
  const { data, error } = await supabase.from('feedback').select('*').eq('order_id', order_id).limit(1)
  if (error) throw error
  return data && data[0] ? data[0] as Feedback : null
}

export async function submitFeedback(guest_id: string, order_id: string, rating: number, comment: string | null){
  const supabase = getSupabase()
  const { error } = await supabase.from('feedback').insert({ guest_id, order_id, rating, comment })
  if (error) throw error
}

export async function getTodayOrders(){
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate()+1).toISOString()
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('orders')
    .select('*, guests(*), order_items(*, menu_items(*))')
    .gte('created_at', start)
    .lt('created_at', end)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as OrderWithGuestItems[]
}

export async function updateOrderStatus(order_id: string, status: 'in_progress'|'served'){
  const supabase = getSupabase()
  const { error } = await supabase.from('orders').update({ status }).eq('id', order_id)
  if (error) throw error
}
