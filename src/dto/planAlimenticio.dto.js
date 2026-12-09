export function crearPlanAlimenticioDto(datos) {
  return {
    titulo: String(datos?.titulo ?? '').trim(),
    objetivo: String(datos?.objetivo ?? '').trim(),
    desayuno: String(datos?.desayuno ?? '').trim(),
    almuerzo: String(datos?.almuerzo ?? '').trim(),
    cena: String(datos?.cena ?? '').trim(),
    colaciones: String(datos?.colaciones ?? '').trim(),
    recomendaciones: String(datos?.recomendaciones ?? '').trim()
  }
}