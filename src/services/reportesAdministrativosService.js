import { solicitarApi } from './api'

// Consultar indicadores con autenticacion JWT.
export function obtenerResumenAdministrativo(token, senal) {
  return solicitarApi('/reportes/resumen', {
    token,
    senal
  })
}