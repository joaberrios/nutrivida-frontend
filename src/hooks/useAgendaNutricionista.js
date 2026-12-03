import { useEffect, useState } from 'react'
import { listarAgendaNutricionista } from '../services/agendaNutricionistaService'

export function useAgendaNutricionista(token) {
  const [citas, setCitas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    const controlador = new AbortController()

    async function cargarAgenda() {
      setCargando(true)
      setError(null)

      try {
        if (!token) {
          const errorSesion = new Error('Debes iniciar sesión.')
          errorSesion.estado = 401
          throw errorSesion
        }

        const resultado = await listarAgendaNutricionista(
          token,
          controlador.signal
        )

        if (!Array.isArray(resultado)) {
          throw new Error('La agenda recibida no es válida.')
        }

        if (!controlador.signal.aborted) {
          setCitas(resultado)
        }
      } catch (errorSolicitud) {
        if (!controlador.signal.aborted) {
          setCitas([])
          setError(errorSolicitud)
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false)
        }
      }
    }

    cargarAgenda()

    return () => controlador.abort()
  }, [token, intento])

  function recargarAgenda() {
    setIntento(anterior => anterior + 1)
  }

  return { citas, cargando, error, recargarAgenda }
}