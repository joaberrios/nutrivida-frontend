import { Alert } from 'react-bootstrap'

// Obtener fecha y hora actuales de Chile.
function obtenerMomentoChile() {
  const formato = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Santiago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  })

  const partes = Object.fromEntries(
    formato.formatToParts(new Date())
      .map(parte => [parte.type, parte.value])
  )

  const hoy = `${partes.year}-${partes.month}-${partes.day}`

  const manana = new Date(Date.UTC(
    Number(partes.year),
    Number(partes.month) - 1,
    Number(partes.day) + 1
  )).toISOString().slice(0, 10)

  return {
    hoy,
    manana,
    horaActual: `${partes.hour}:${partes.minute}`
  }
}

// Recordatorios visibles al consultar Mis citas.
function AvisosCitasProximas({ reservas = [] }) {
  if (!Array.isArray(reservas) || reservas.length === 0) {
    return null
  }

  const { hoy, manana, horaActual } = obtenerMomentoChile()

  const proximas = reservas
    .filter(reserva => {
      const estado = String(
        reserva.estado || ''
      ).trim().toLowerCase()

      if (!['pendiente', 'confirmada'].includes(estado)) {
        return false
      }

      const fecha = String(
        reserva.fecha_reserva || ''
      ).slice(0, 10)

      const hora = String(
        reserva.hora_reserva || ''
      ).slice(0, 5)

      if (!/^\d{2}:\d{2}$/.test(hora)) {
        return false
      }

      return (
        (fecha === hoy && hora >= horaActual) ||
        fecha === manana
      )
    })
    .sort((primera, segunda) => {
      const fechaPrimera =
        `${primera.fecha_reserva} ${primera.hora_reserva}`

      const fechaSegunda =
        `${segunda.fecha_reserva} ${segunda.hora_reserva}`

      return fechaPrimera.localeCompare(fechaSegunda)
    })
    .slice(0, 3)

  if (proximas.length === 0) {
    return null
  }

  return (
    <Alert variant="info" className="mb-4">
      <Alert.Heading as="h2" className="h6">
        Recordatorio de proximas citas
      </Alert.Heading>

      <ul className="mb-0">
        {proximas.map(reserva => {
          const fecha = String(
            reserva.fecha_reserva
          ).slice(0, 10)

          const dia = fecha === hoy ? 'Hoy' : 'Mañana'

          return (
            <li key={reserva.id} className="mb-2">
              <strong>{dia}</strong>
              {' a las '}
              {String(reserva.hora_reserva).slice(0, 5)}
              {' - '}
              {reserva.servicio}
              {' con '}
              {reserva.nutricionista}
            </li>
          )
        })}
      </ul>

      <small>
        Revisa los detalles de tus reservas antes
        de asistir a la consulta.
      </small>
    </Alert>
  )
}

export default AvisosCitasProximas