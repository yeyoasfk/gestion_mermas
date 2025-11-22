import React, { useEffect, useState } from 'react'
import { mermaData } from '@/api/api'
import HistorialMermaBlockchain from '@/components/HistorialMermaBlockchain'
import { Button } from '@/components/ui/button'

export default function AuditoriaBlockchain() {
  const [mermas, setMermas] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<number | null>(null)

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true)
        const resp = await mermaData()
        if (resp.data?.success) setMermas(resp.data.mermas ?? [])
      } catch (err) {
        console.error('Error cargando mermas para auditoría', err)
      } finally { setLoading(false) }
    }
    fetch()
  }, [])

  return (
    <div className="min-h-screen bg-neutral-50 p-6">
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="bg-white rounded-lg p-6">
          <h1 className="text-2xl font-bold">Auditoría - Trazabilidad en blockchain</h1>
          <p className="text-sm text-gray-600 mt-1">Lista de mermas y acceso rápido a su historial en ledger.</p>
        </div>

        {/* Información técnica sobre almacenamiento */}
        <div className="bg-white rounded-lg p-6">
          <h3 className="font-semibold">Información técnica</h3>
          <p className="text-sm text-gray-700 mt-2">Los registros de inventario y mermas se almacenan en dos lugares:</p>
          <ul className="list-disc ml-6 mt-2 text-sm text-gray-700">
            <li>Base de datos relacional (por ejemplo PostgreSQL en AWS RDS) — guarda el estado actual de los registros (tablas de mermas, lotes, inventario).</li>
            <li>Ledger blockchain (archivos JSON en servidor) — guarda el historial inmutable de transacciones con <code>hash</code> y <code>previous_hash</code>. Ruta de ejemplo en este proyecto backend: <code>Proyecto_integracion-BackEnd/proyecto_integracion/blockchain_ledger/ledger.json</code></li>
          </ul>
          <p className="text-sm text-gray-600 mt-3">Cada operación relevante (crear merma, aprobar/rechazar, asociar a lote, inactivar lote, etc.) genera una transacción en el ledger: ésta contiene el hash de la transacción, el hash anterior encadenado y metadatos (usuario, timestamp, tipo de acción).</p>
        </div>

        <div className="bg-white rounded-lg p-6">
          {loading ? (
            <div>Cargando mermas...</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 text-left">ID</th>
                  <th className="p-2 text-left">Fecha</th>
                  <th className="p-2 text-left">Estado</th>
                  <th className="p-2 text-left">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {mermas.map((m: any) => (
                  <tr key={m.id} className="border-b">
                    <td className="p-2">{m.id}</td>
                    <td className="p-2">{m.fecha_registro}</td>
                    <td className="p-2">{m.estado}</td>
                    <td className="p-2">
                      <Button onClick={() => setSelected(m.id)}>Ver historial en blockchain</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {selected && (
          <div className="bg-white rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Historial blockchain - Merma {selected}</h3>
              <Button variant="outline" onClick={() => setSelected(null)}>Cerrar</Button>
            </div>
            <HistorialMermaBlockchain mermaId={selected} />
          </div>
        )}
      </div>
    </div>
  )
}
