// Preparar los datos de una ficha para enviarlos a la API.
export function crearFichaClinicaDto(datos) {
  return {
    antecedentes: String(datos.antecedentes ?? '').trim(),
    objetivos: String(datos.objetivos ?? '').trim(),
    observaciones: String(datos.observaciones ?? '').trim()
  }
}