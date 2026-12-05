import { solicitarApi } from './api'
import {
  crearMedicionNutricionalDto
} from '../dto/medicionNutricional.dto'

// Registrar una medicion en una ficha del nutricionista.
export function registrarMedicion(idFicha, datos, token) {
  return solicitarApi(
    `/fichas-clinicas/nutricionista/${idFicha}/mediciones`,
    {
      metodo: 'POST',
      datos: crearMedicionNutricionalDto(datos),
      token
    }
  )
}

// Consultar el historial de una ficha del nutricionista.
export function listarMedicionesNutricionista(
  idFicha,
  token,
  senal
) {
  return solicitarApi(
    `/fichas-clinicas/nutricionista/${idFicha}/mediciones`,
    {
      token,
      senal
    }
  )
}

// Consultar el historial de una ficha propia del paciente.
export function listarMedicionesPaciente(
  idFicha,
  token,
  senal
) {
  return solicitarApi(
    `/fichas-clinicas/paciente/${idFicha}/mediciones`,
    {
      token,
      senal
    }
  )
}