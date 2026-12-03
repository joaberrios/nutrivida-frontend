import { Badge, Table } from 'react-bootstrap'

// Mostrar el estado de cada reserva.
function obtenerColorEstado(estado) {
  switch (String(estado || '').toLowerCase()) {
    case 'confirmada':
      return 'success'
    case 'pendiente':
      return 'warning'
    case 'cancelada':
      return 'secondary'
    default:
      return 'dark'
  }
}

// Mostrar las reservas registradas en la clinica.
function TablaReservasAdmin({ reservas }) {
  return (
    <Table responsive striped bordered hover>
      <thead>
        <tr>
          <th>ID</th>
          <th>Paciente</th>
          <th>Servicio</th>
          <th>Nutricionista</th>
          <th>Fecha</th>
          <th>Hora</th>
          <th>Duración</th>
          <th>Precio</th>
          <th>Estado</th>
        </tr>
      </thead>

      <tbody>
        {reservas.map(reserva => (
          <tr key={reserva.id}>
            <td>{reserva.id}</td>
            <td>{reserva.paciente}</td>
            <td>{reserva.servicio}</td>
            <td>{reserva.nutricionista}</td>
            <td>{reserva.fecha_reserva}</td>
            <td>{reserva.hora_reserva}</td>
            <td>{reserva.duracion_minutos ?? '-'} min</td>
            <td>
              {reserva.precio == null
                ? '-'
                : Number(reserva.precio).toLocaleString('es-CL', {
                    style: 'currency',
                    currency: 'CLP'
                  })}
            </td>
            <td>
              <Badge bg={obtenerColorEstado(reserva.estado)}>
                {reserva.estado}
              </Badge>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  )
}

export default TablaReservasAdmin