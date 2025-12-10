"use client"
import { MenuItem } from '../lib/types'

type MenuSectionProps = { title: string; items: MenuItem[]; selectedId?: string | null; selectedIds?: string[]; onSelect: (id: string) => void; showPrice?: boolean }

export default function MenuSection({ title, items, selectedId, selectedIds, onSelect, showPrice }: MenuSectionProps){
  return (
    <section className="flex flex-col w-full">
      {items.map(i => (
        <div
          key={i.id}
          onClick={()=>onSelect(i.id)}
          className={
            `w-full rounded-xl border p-4 shadow-sm flex items-center justify-between gap-4 cursor-pointer bg-white mb-3 ` +
            ((selectedIds?.includes(i.id) || selectedId===i.id) ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200')
          }
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center">🍽️</div>
            <div>
              <div className="text-lg font-semibold">{i.name}</div>
              {i.description ? <div className="subtitle">{i.description}</div> : null}
              {showPrice ? <div className="mt-2 font-bold">${Number(i.price).toFixed(2)}</div> : null}
            </div>
          </div>
          <div className="flex-shrink-0 ml-auto" />
        </div>
      ))}
    </section>
  )
}
