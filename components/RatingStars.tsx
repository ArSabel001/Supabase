"use client"
type Props = { value: number; onChange: (v: number) => void }
export default function RatingStars({ value, onChange }: Props){
  return (
    <div className="flex gap-2">
      {[1,2,3,4,5].map(v => (
        <button key={v} aria-label={`${v}`} className={`btn ${value>=v ? 'bg-yellow-400 text-dark' : 'bg-gray-200 text-dark'}`} onClick={()=>onChange(v)}>★</button>
      ))}
    </div>
  )
}
