'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

export function Header() {
  const pathname = usePathname()
  const showNav = pathname !== '/'
  const [isHost, setIsHost] = useState(false)
  const [isStaff, setIsStaff] = useState(false)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsHost(localStorage.getItem('is_host') === 'true')
      setIsStaff(localStorage.getItem('is_staff') === 'true')
    }
  }, [])
  return (
    <header className="w-full bg-white shadow">
      <div className="container-app flex items-center justify-between py-4">
        <Link href="/">
          <img src="/supalogo.svg" alt="Supabase" className="h-10 w-auto" />
        </Link>
        {showNav && (
          <nav className="flex gap-4 text-sm">
            <Link href="/menu" className="text-gray-700 hover:text-dark">
              Menú
            </Link>
            <Link href="/mis-pedidos" className="text-gray-700 hover:text-dark">
              Mis pedidos
            </Link>
            <Link href="/host?token=HOST_EVENT_2025" className="text-gray-700 hover:text-dark" style={{display: isHost ? 'inline' : 'none'}}>Vista anfitrión</Link>
            <Link href="/admin?token=SUPABASE_EVENT_2025" className="text-gray-700 hover:text-dark" style={{display: isStaff ? 'inline' : 'none'}}>Vista meseros</Link>
          </nav>
        )}
      </div>
    </header>
  )
}
