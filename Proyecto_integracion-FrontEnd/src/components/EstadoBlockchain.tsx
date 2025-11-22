import React, { useEffect, useState } from 'react'
import { verificarIntegridadLedger } from '@/api/blockchainapi'

export default function EstadoBlockchain() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [integridad, setIntegridad] = useState<any>(null)

  useEffect(() => {
    let mounted = true
    const fetchStatus = async () => {
      try {
        setLoading(true)
        const resp = await verificarIntegridadLedger()
        if (!mounted) return
        setIntegridad(resp.data)
      } catch (err: any) {
        console.error('Error verificando integridad ledger', err)
        setError('No fue posible verificar el estado de blockchain')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    fetchStatus()
    return () => { mounted = false }
  }, [])

  if (loading) {
    return (
      <div className="fixed top-4 right-4 z-50">
        <div className="bg-gray-100 text-gray-700 px-3 py-2 rounded shadow-md text-sm">Cargando estado blockchain…</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="fixed top-4 right-4 z-50">
        <div className="bg-yellow-100 text-yellow-800 px-3 py-2 rounded shadow-md text-sm">Estado blockchain: no disponible</div>
      </div>
    )
  }

  // Si backend no expone verificación de integridad, mostrar aviso y enlace a auditoría
  if (integridad && integridad.available === false) {
    return (
      <div className="fixed top-4 right-4 z-50">
        <div className="bg-gray-100 text-gray-800 px-3 py-2 rounded shadow-md text-sm">
          Verificación de integridad no disponible en backend. Ir a <a className="underline" href="/auditoria">Auditoría</a>
        </div>
      </div>
    )
  }

  const valid = integridad?.valid === true
  const total = integridad?.total_transactions ?? integridad?.total ?? 0

  return (
    <div className="fixed top-4 right-4 z-50">
      <div
        className={`px-3 py-2 rounded shadow-md text-sm flex items-center gap-2 ${
          valid ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
        }`}
        title={valid ? 'Ledger verificado' : 'Integridad comprometida'}
      >
        <strong>{valid ? 'Blockchain operativo' : 'Alerta: integridad comprometida'}</strong>
        <span className="text-xs text-gray-600">| Transacciones: {total}</span>
      </div>
    </div>
  )
}
