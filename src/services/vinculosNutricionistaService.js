import { solicitarApi } from './api'

// Asociar una cuenta autorizada a un nutricionista.
export function vincularCuentaNutricionista(
  idNutricionista,
  idUsuario,
  token
) {
  return solicitarApi(`/nutricionistas/${idNutricionista}/usuario`, {
    metodo: 'PUT',
    token,
    datos: {
      usuario_id: idUsuario
    }
  })
}