import type { OrderWithGuestItems } from './types'

function formatDate(d: string){
  const dt = new Date(d)
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${pad(dt.getDate())}/${pad(dt.getMonth()+1)}/${dt.getFullYear()} ${pad(dt.getHours())}:${pad(dt.getMinutes())}`
}

export async function exportOrdersCsv(orders: OrderWithGuestItems[]){
  const header = ['PedidoID','FechaHora','Invitado','Estado','Comentario','Producto','Categoría','Cantidad','PrecioUnitario','Subtotal','TotalPedido']
  const rows: string[][] = []
  for (const o of orders){
    const total = o.order_items.reduce((s, it) => s + Number(it.unit_price) * it.quantity, 0)
    for (const it of o.order_items){
      const subtotal = Number(it.unit_price) * it.quantity
      rows.push([
        o.id,
        formatDate(o.created_at),
        o.guests?.name || '',
        o.status,
        o.comment || '',
        it.menu_items.name,
        it.menu_items.category,
        String(it.quantity),
        String(it.unit_price),
        String(subtotal.toFixed(2)),
        String(total.toFixed(2))
      ])
    }
  }
  const csv = [header, ...rows].map(r => r.map(cell => `"${String(cell).replace(/"/g,'""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const a = document.createElement('a')
  const url = URL.createObjectURL(blob)
  a.href = url
  const stamp = new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')
  a.download = `pedidos_evento_excel_${stamp}.csv`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export async function exportOrdersPdf(orders: OrderWithGuestItems[]){
  const jsPDF = (await import('jspdf')).default
  const autoTable = (await import('jspdf-autotable')).default
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const generatedAt = formatDate(new Date().toISOString())
  const head = [['FechaHora','Invitado','Producto','Categoría','Cantidad','Precio Unitario','Subtotal','Estado']]
  const body: any[] = []
  const calcTotal = (status: 'served'|'placed') => (
    (orders && orders.length)
      ? orders
          .filter(o => o.status === status)
          .reduce((sum, o) => sum + o.order_items.reduce((s, it) => s + Number(it.unit_price) * it.quantity, 0), 0)
      : 0
  )
  const servedTotal = calcTotal('served')
  const placedTotal = calcTotal('placed')
  if (orders && orders.length){
    for (const o of orders){
      for (const it of o.order_items){
        body.push([
          formatDate(o.created_at),
          o.guests?.name || '',
          it.menu_items.name,
          it.menu_items.category,
          String(it.quantity),
          Number(it.unit_price).toFixed(2),
          (Number(it.unit_price)*it.quantity).toFixed(2),
          o.status
        ])
      }
    }
  } else {
    body.push(['', 'No existen pedidos registrados aún.', '', '', '', '', '', ''])
  }

  autoTable(doc, {
    head,
    body,
    margin: { top: 80, bottom: 50, left: 40, right: 40 },
    styles: { fontSize: 10 },
    didParseCell: (data: any) => {
      if (!orders || orders.length===0){
        if (data.row.index === 0) {
          data.cell.styles.fillColor = [240,240,240]
        }
      }
    },
    didDrawPage: (data: any) => {
      const pageWidth = doc.internal.pageSize.getWidth()
      doc.setFontSize(14)
      doc.text('Reporte de pedidos — Evento', pageWidth/2, 30, { align: 'center' })
      doc.setFontSize(10)
      doc.text(`Generado: ${generatedAt}`, pageWidth-40, 50, { align: 'right' })
    }
  })

  // Total general al final del reporte
  {
    let y = (doc as any).lastAutoTable ? (doc as any).lastAutoTable.finalY + 24 : 120
    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    if (y > pageHeight - 100){ doc.addPage(); y = 80 }
    doc.setFontSize(12)
    doc.text(`Total SERVED: ${servedTotal.toFixed(2)}`, pageWidth-40, y, { align: 'right' })
    y += 18
    doc.text(`Total PLACED: ${placedTotal.toFixed(2)}`, pageWidth-40, y, { align: 'right' })
  }

  const totalPages = doc.getNumberOfPages()
  for (let i=1; i<=totalPages; i++){
    doc.setPage(i)
    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    doc.setFontSize(9)
    doc.text('ManuaRest — Reporte de pedidos', pageWidth/2, pageHeight-30, { align: 'center' })
    doc.text(`Página ${i} de ${totalPages}`, pageWidth/2, pageHeight-16, { align: 'center' })
  }

  const stamp = (() => {
    const d = new Date()
    const pad = (n: number) => n.toString().padStart(2,'0')
    return `${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`
  })()
  doc.save(`pedidos_evento_${stamp}.pdf`)
}
