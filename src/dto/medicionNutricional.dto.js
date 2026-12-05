// Convertir una medida ingresada por el usuario.
function convertirMedida(valor) {
  if (typeof valor === 'number') {
    return valor
  }

  return Number(String(valor ?? '').trim().replace(',', '.'))
}

// Preparar una medicion nutricional para la API.
export function crearMedicionNutricionalDto(datos) {
  return {
    fecha_medicion: String(datos.fecha_medicion ?? '').trim(),
    peso_kg: convertirMedida(datos.peso_kg),
    talla_cm: convertirMedida(datos.talla_cm),
    cintura_cm: convertirMedida(datos.cintura_cm),
    observaciones: String(datos.observaciones ?? '').trim()
  }
}