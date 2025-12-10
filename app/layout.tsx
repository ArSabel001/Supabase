import './globals.css'
import type { ReactNode } from 'react'
import { Header } from '@/components/Header'

export const metadata = {
  title: 'Evento',
  description: 'PWA de pedidos del evento',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-gray-50 text-dark">
        <Header />
        <main className="container-app my-6" suppressHydrationWarning>{children}</main>
      </body>
    </html>
  )
}
