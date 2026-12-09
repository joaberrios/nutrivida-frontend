import { solicitarApi } from './api'
import { crearPlanAlimenticioDto } from '../dto/planAlimenticio.dto'

// Obtener el plan desde la cuenta del nutricionista.
export function obtenerPlanNutricionista(idFicha, token, senal) {
  return solicitarApi(
    `/fichas-clinicas/nutricionista/${idFicha}/plan`,
    { token, senal }
  )
}

// Crear o actualizar un plan alimenticio.
export function guardarPlanNutricionista(idFicha, datos, token) {
  return solicitarApi(
    `/fichas-clinicas/nutricionista/${idFicha}/plan`,
    {
      metodo: 'PUT',
      datos: crearPlanAlimenticioDto(datos),
      token
    }
  )
}

// Obtener el plan desde la cuenta del paciente.
export function obtenerPlanPaciente(idFicha, token, senal) {
  return solicitarApi(
    `/fichas-clinicas/paciente/${idFicha}/plan`,
    { token, senal }
  )
}