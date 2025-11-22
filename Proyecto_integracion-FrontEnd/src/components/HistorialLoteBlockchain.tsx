import React, { useEffect, useState } from 'react'
import { obtenerHistorialLote } from '@/api/blockchainapi'

interface HistorialEvent {
  fecha: string
  tipo_accion_display: string
  usuario?: string
  usuario_id?: number
  tx_hash?: string
  previous_hash?: string | null
}

interface Props {
  loteId: number
}

export default function HistorialLoteBlockchain({ loteId }: Props) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    let mounted = true
    const fetch = async () => {
      try {
        setLoading(true)
        const resp = await obtenerHistorialLote(loteId)
        if (!mounted) return
        setData(resp.data)
      } catch (err: any) {
        console.error('Error obteniendo historial lote', err)
        setError('No se pudo cargar el historial en blockchain')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    fetch()
    return () => { mounted = false }
  }, [loteId])

  if (loading) return <div className="text-sm text-gray-600">Cargando historial blockchain del lote...</div>
  if (error) return <div className="text-sm text-red-600">{error}</div>
  if (!data || !data.success) return <div className="text-sm text-gray-600">No hay historial en blockchain para este lote</div>

  const header = data.header || {}
  const historial: HistorialEvent[] = data.historial ?? []

  return (
    <div className="space-y-3">
      <div className="text-sm">
        <div><strong>ID Lote:</strong> {loteId}</div>
        <div><strong>Código Lote:</strong> {header.lote_codigo ?? '—'}</div>
        {header.blockchain_tx_id && (
          <div className="break-words text-xs text-gray-700">TX Creación: {header.blockchain_tx_id}</div>
        )}
        {header.blockchain_inactivation_tx_id && (
          <div className="break-words text-xs text-gray-700">TX Inactivación: {header.blockchain_inactivation_tx_id}</div>
        )}
      </div>

      <div className="overflow-auto">
        <table className="w-full text-sm table-auto border">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 text-left">Fecha / Hora</th>
              <th className="p-2 text-left">Acción</th>
              <th className="p-2 text-left">Usuario</th>
              <th className="p-2 text-left">Tx Hash</th>
              <th className="p-2 text-left">Previous Hash</th>
            </tr>
          </thead>
          <tbody>
            {historial.map((ev, idx) => (
              <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="p-2 align-top">{new Date(ev.fecha).toLocaleString()}</td>
                <td className="p-2 align-top">{ev.tipo_accion_display}</td>
                <td className="p-2 align-top">{ev.usuario ?? (ev.usuario_id ? `ID: ${ev.usuario_id}` : '—')}</td>
                <td className="p-2 align-top break-words text-xs">{ev.tx_hash ?? '—'}</td>
                <td className="p-2 align-top break-words text-xs">{ev.previous_hash ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
