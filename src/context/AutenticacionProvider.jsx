import { useCallback, useEffect, useMemo, useState } from 'react'
import { AutenticacionContext } from './AutenticacionContext'
import { iniciarSesion as iniciarSesionApi } from '../services/autenticacionService'

export function AutenticacionProvider({ children }) {
  const [sesion, setSesion] = useState(null)
  const [sesionVencida, setSesionVencida] = useState(false)

  const iniciarSesion = useCallback(async (correo, contrasena) => {
    const respuesta = await iniciarSesionApi({
      correo,
      contrasena
    })

    if (
      !respuesta.accessToken ||
      !respuesta.usuario ||
      !Number.isFinite(respuesta.expiresIn) ||
      respuesta.expiresIn <= 0
    ) {
      throw new Error('La respuesta del servidor no es válida.')
    }

    setSesion({
      token: respuesta.accessToken,
      usuario: respuesta.usuario,
      vencimiento: Date.now() + respuesta.expiresIn * 1000
    })

    setSesionVencida(false)

    return respuesta.usuario
  }, [])

  const cerrarSesion = useCallback(() => {
    setSesion(null)
    setSesionVencida(false)
  }, [])

  useEffect(() => {
    if (!sesion) return

    const tiempoRestante =
      sesion.vencimiento - Date.now()

    const temporizador = setTimeout(() => {
      setSesion(null)
      setSesionVencida(true)
    }, Math.max(0, tiempoRestante))

    return () => clearTimeout(temporizador)
  }, [sesion])

  const valorContexto = useMemo(() => ({
    usuario: sesion?.usuario ?? null,
    token: sesion?.token ?? null,
    autenticado: Boolean(sesion),
    sesionVencida,
    iniciarSesion,
    cerrarSesion
  }), [sesion, sesionVencida, iniciarSesion, cerrarSesion])

  return (
    <AutenticacionContext.Provider value={valorContexto}>
      {children}
    </AutenticacionContext.Provider>
  )
}
