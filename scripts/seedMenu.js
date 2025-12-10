const { createClient } = require('@supabase/supabase-js')

async function main(){
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY
  if (!url || !key){
    console.error('Faltan variables NEXT_PUBLIC_SUPABASE_URL y clave pública')
    process.exit(1)
  }
  const supabase = createClient(url, key)

  const { data: existing, error: errCount } = await supabase.from('menu_items').select('id', { count: 'exact', head: true })
  if (errCount){
    console.error('Error contando items:', errCount)
    process.exit(1)
  }
  const count = (existing && existing.length) || 0
  if (count > 0){
    console.log(`Ya existen ${count} items en menu_items. No se inserta.`)
    process.exit(0)
  }

  const rows = [
    // COMIDA
    { name: 'Wrap', description: 'Wrap con opción de chicken crispy, pollo mechado o César.', price: 7.00, category: 'food', is_available: true },
    { name: 'Hamburguesas', description: 'Cheese, chicken crispy, bacon cheese, caramelo o hawaiana.', price: 8.00, category: 'food', is_available: true },
    { name: 'Sánduche costilla', description: 'Sánduche de costilla.', price: 7.50, category: 'food', is_available: true },
    { name: 'Sánduche MANUA', description: 'Sánduche MANUA especial de la casa.', price: 7.50, category: 'food', is_available: true },
    { name: 'Alitas (6 unidades)', description: 'Alitas de pollo (6) con salsas específicas de la casa.', price: 6.50, category: 'food', is_available: true },
    { name: 'Alitas (12 unidades)', description: 'Alitas de pollo (12) con salsas específicas de la casa.', price: 11.00, category: 'food', is_available: true },
    // BEBIDAS
    { name: 'Limonada frutos rojos', description: 'Limonada de frutos rojos.', price: 3.00, category: 'drink', is_available: true },
    { name: 'Limonada albahaca', description: 'Limonada con albahaca.', price: 3.00, category: 'drink', is_available: true },
    { name: 'Infusión manzanilla', description: 'Infusión de manzanilla.', price: 2.50, category: 'drink', is_available: true },
    { name: 'Infusión menta / hierbabuena', description: 'Infusión de menta / hierbabuena.', price: 2.50, category: 'drink', is_available: true },
    { name: 'Infusión jengibre / orégano', description: 'Infusión de jengibre / orégano.', price: 2.50, category: 'drink', is_available: true },
    { name: 'Frozen / jugo banana', description: 'Frozen o jugo de banana.', price: 3.50, category: 'drink', is_available: true },
    { name: 'Frozen / jugo maracuyá', description: 'Frozen o jugo de maracuyá.', price: 3.50, category: 'drink', is_available: true },
    { name: 'Frozen / jugo mora', description: 'Frozen o jugo de mora.', price: 3.50, category: 'drink', is_available: true },
    { name: 'Frozen / jugo naranja', description: 'Frozen o jugo de naranja.', price: 3.50, category: 'drink', is_available: true },
    { name: 'Frozen / jugo fresa', description: 'Frozen o jugo de fresa.', price: 3.50, category: 'drink', is_available: true },
    { name: 'Agua', description: 'Agua embotellada.', price: 1.50, category: 'drink', is_available: true },
    { name: 'Cola', description: 'Gaseosa cola.', price: 2.00, category: 'drink', is_available: true },
    { name: 'Fuze Tea', description: 'Té frío Fuze Tea.', price: 2.00, category: 'drink', is_available: true },
    { name: 'Cerveza Club verde', description: 'Cerveza Club verde.', price: 3.50, category: 'drink', is_available: true },
    { name: 'Cerveza Corona', description: 'Cerveza Corona.', price: 4.00, category: 'drink', is_available: true },
    { name: 'Café americano', description: 'Café americano caliente.', price: 2.50, category: 'drink', is_available: true },
  ]

  const { error } = await supabase.from('menu_items').insert(rows)
  if (error){
    console.error('Error insertando items:', error)
    process.exit(1)
  }
  const { count: total, error: errTotal } = await supabase.from('menu_items').select('*', { count: 'exact' })
  if (errTotal){
    console.error('Error consultando total:', errTotal)
    process.exit(1)
  }
  console.log(`Insertados correctamente. Total actual en menu_items: ${total}`)
}

main()
