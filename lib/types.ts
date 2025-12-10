export type Guest = { id: string; name: string; is_host: boolean | null; is_staff?: boolean | null; created_at: string | null }
export type MenuItem = { id: string; name: string; description: string | null; price: number; category: 'food' | 'drink'; is_available: boolean; created_at: string | null }
export type Order = { id: string; guest_id: string; status: 'placed'|'updated'|'in_progress'|'served'|'cancelled'; comment: string | null; can_edit_until: string | null; created_at: string; updated_at: string | null }
export type OrderItem = { id: string; order_id: string; menu_item_id: string; quantity: number; unit_price: number; created_at: string | null }
export type Feedback = { id: string; guest_id: string; order_id: string | null; rating: number; comment: string | null; created_at: string | null }

export type OrderWithItems = Order & { order_items: (OrderItem & { menu_items: MenuItem })[] }
export type OrderWithGuestItems = Order & { guests: Guest; order_items: (OrderItem & { menu_items: MenuItem })[] }
