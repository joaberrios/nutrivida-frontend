import { solicitarApi } from './api'
import { crearFichaClinicaDto } from '../dto/fichaClinica.dto'

// Consultar pacientes asignados al nutricionista.
export function listarPacientesAsignados(token, senal) {
  return solicitarApi('/fichas-clinicas/nutricionista/pacientes', {
    token,
    senal
  })
}

// Consultar las fichas del nutricionista autenticado.
export function listarFichasNutricionista(token, senal) {
  return solicitarApi('/fichas-clinicas/nutricionista', {
    token,
    senal
  })
}

// Consultar una ficha del nutricionista.
export function obtenerFichaNutricionista(idFicha, token, senal) {
  return solicitarApi(
    `/fichas-clinicas/nutricionista/${idFicha}`,
    { token, senal }
  )
}

// Crear la ficha de un paciente asignado.
export function guardarFichaClinica(idPaciente, datos, token) {
  return solicitarApi(
    `/fichas-clinicas/nutricionista/pacientes/${idPaciente}`,
    {
      metodo: 'POST',
      datos: crearFichaClinicaDto(datos),
      token
    }
  )
}

// Actualizar una ficha del nutricionista autenticado.
export function actualizarFichaClinica(idFicha, datos, token) {
  return solicitarApi(
    `/fichas-clinicas/nutricionista/${idFicha}`,
    {
      metodo: 'PUT',
      datos: crearFichaClinicaDto(datos),
      token
    }
  )
}

// Consultar las fichas del paciente autenticado.
export function listarFichasPaciente(token, senal) {
  return solicitarApi('/fichas-clinicas/paciente', {
    token,
    senal
  })
}

// Consultar una ficha propia del paciente.
export function obtenerFichaPaciente(idFicha, token, senal) {
  return solicitarApi(
    `/fichas-clinicas/paciente/${idFicha}`,
    { token, senal }
  )
}