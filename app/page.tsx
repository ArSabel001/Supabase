'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { getSupabase } from '../lib/supabaseClient' // ajusta la ruta si está en otro sitio

export default function HomePage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [storedName, setStoredName] = useState<string | null>(null)
  const [hasGuest, setHasGuest] = useState(false)
  const [isReady, setIsReady] = useState(false)

  // Revisar si el dispositivo ya está registrado
  useEffect(() => {
    if (typeof window === 'undefined') return

    const guestId = window.localStorage.getItem('guest_id')
    const guestName = window.localStorage.getItem('guest_name')
    const isHost = window.localStorage.getItem('is_host') === 'true'
    const isStaff = window.localStorage.getItem('is_staff') === 'true'

    if (guestId && guestName) {
      setHasGuest(true)
      setStoredName(guestName)
      if (isHost) {
        router.replace('/host?token=HOST_EVENT_2025')
        setIsReady(true)
        return
      }
      if (isStaff) {
        router.replace('/admin?token=SUPABASE_EVENT_2025')
        setIsReady(true)
        return
      }
      ;(async () => {
        try {
          const { data } = await getSupabase().from('guests').select('is_host, is_staff').eq('id', guestId).single()
          if (data) {
            window.localStorage.setItem('is_host', data.is_host ? 'true' : 'false')
            window.localStorage.setItem('is_staff', data.is_staff ? 'true' : 'false')
          }
        } catch {}
      })()
    }

    setIsReady(true)
  }, [])


  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return

    const supabase = getSupabase()

    const normalized = trimmed.toLowerCase()
    const isHost = normalized === 'isabelhost' || normalized === 'isabelhostsupa'
    const isStaff = normalized === 'manuastaff'

    const { data, error } = await supabase
      .from('guests')
      .insert({ name: trimmed, is_host: isHost, is_staff: isStaff })
      .select('id')
      .single()

    if (error) {
      console.error(error.message || error)
      alert(error.message || 'Ocurrió un problema registrando tu nombre. Intenta de nuevo.')
      return
    }

    if (typeof window !== 'undefined') {
      window.localStorage.setItem('guest_id', data.id)
      window.localStorage.setItem('guest_name', trimmed)
      window.localStorage.setItem('is_host', isHost ? 'true' : 'false')
      window.localStorage.setItem('is_staff', isStaff ? 'true' : 'false')
    }

    if (isHost) router.push('/host?token=HOST_EVENT_2025')
    else if (isStaff) router.push('/admin?token=SUPABASE_EVENT_2025')
    else router.push('/menu')
  }

  const handleContinue = () => {
    const isHost = typeof window !== 'undefined' ? (window.localStorage.getItem('is_host') === 'true') : false
    const isStaff = typeof window !== 'undefined' ? (window.localStorage.getItem('is_staff') === 'true') : false
    if (isHost) router.push('/host?token=HOST_EVENT_2025')
    else if (isStaff) router.push('/admin?token=SUPABASE_EVENT_2025')
    else router.push('/menu')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg">
        <h1 className="mb-2 text-center text-2xl font-semibold">
          Bienvenido al evento
        </h1>

        {!isReady ? (
          <>
            <p className="mb-6 text-center text-sm text-gray-600">Cargando…</p>
          </>
        ) : !hasGuest ? (
          <>
            <p className="mb-6 text-center text-sm text-gray-600">
              Ingresa tu nombre para comenzar a ordenar
            </p>
            <form onSubmit={handleRegister} className="space-y-4">
              <input
                type="text"
                placeholder="Tu nombre"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-base outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-emerald-500 py-2 text-center text-white font-medium hover:bg-emerald-600"
              >
                Continuar
              </button>
            </form>
          </>
        ) : (
          <>
            <p className="mt-2 text-center text-lg font-medium">
              Hola, {storedName}
            </p>
            <p className="mb-6 mt-2 text-center text-sm text-gray-600">
              Puedes seguir ordenando cuando quieras.
            </p>
            <button
              onClick={handleContinue}
              className="w-full rounded-lg bg-emerald-500 py-2 text-center text-white font-medium hover:bg-emerald-600"
            >
              Seguir ordenando
            </button>
          </>
        )}
      </div>
    </div>
  )
}
