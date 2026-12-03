import { solicitarApi } from './api'

// Consultar exclusivamente las citas del nutricionista autenticado.
export function listarAgendaNutricionista(token, senal) {
  return solicitarApi('/nutricionistas/mis-citas', {
    token,
    senal
  })
}