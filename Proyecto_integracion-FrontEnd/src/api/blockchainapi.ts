import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/',
})

const getToken = () => JSON.parse(localStorage.getItem('user') || '{}').token

export const verificarIntegridadLedger = async () => {
  const token = getToken()
  try {
    return await api.get('blockchain/verificar-integridad/', {
      headers: { Authorization: `Token ${token}` },
    })
  } catch (err: any) {
    // Si backend no expone esta ruta, devolvemos un objeto indicando que la verificación no está disponible
    return Promise.resolve({ data: { available: false } })
  }
}

export const obtenerHistorialMerma = (mermaId: number) => {
  const token = getToken()
  // En el backend actual el endpoint expuesto es: data/mermas/<id>/historial/
  return api.get(`data/mermas/${mermaId}/historial/`, {
    headers: { Authorization: `Token ${token}` },
  })
}

export const obtenerHistorialLote = (loteId: number) => {
  const token = getToken()
  // En el backend actual el endpoint expuesto es: data/lotes/<id>/historial/
  return api.get(`data/lotes/${loteId}/historial/`, {
    headers: { Authorization: `Token ${token}` },
  })
}

export default api
