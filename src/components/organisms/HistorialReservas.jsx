import { Link } from 'react-router-dom'
import { Table, Badge } from 'react-bootstrap'
import BotonCancelarPaciente from '../molecules/BotonCancelarPaciente'

// Mostrar las reservas del paciente con sus acciones.
function HistorialReservas({
  reservas,
  alCancelar,
  procesando = false
}) {
  function colorEstado(estado) {
    switch (String(estado || '').toLowerCase()) {
      case 'confirmada':
        return 'success'
      case 'pendiente':
        return 'warning'
      case 'cancelada':
        return 'secondary'
      default:
        return 'secondary'
    }
  }

  return (
    <Table responsive striped bordered hover>
      <thead>
        <tr>
          <th>Reserva</th>
          <th>Servicio</th>
          <th>Nutricionista</th>
          <th>Fecha</th>
          <th>Hora</th>
          <th>Duración</th>
          <th>Precio</th>
          <th>Estado</th>
          <th>Acciones</th>
        </tr>
      </thead>

      <tbody>
        {reservas.map((reserva) => (
          <tr key={reserva.id}>
            <td>{reserva.id}</td>
            <td>{reserva.servicio}</td>
            <td>{reserva.nutricionista}</td>

            <td>
              {String(reserva.fecha_reserva).slice(0, 10)}
            </td>

            <td>
              {String(reserva.hora_reserva).slice(0, 5)}
            </td>

            <td>{reserva.duracion_minutos} minutos</td>

            <td>
              {Number(reserva.precio).toLocaleString('es-CL', {
                style: 'currency',
                currency: 'CLP'
              })}
            </td>

            <td>
              <Badge bg={colorEstado(reserva.estado)}>
                {reserva.estado}
              </Badge>
            </td>

            <td>
              
<div className="d-flex flex-wrap align-items-center gap-2">
  <BotonCancelarPaciente
                reserva={reserva}
                procesando={procesando}
                alCancelar={alCancelar}
              />

  {['pendiente', 'confirmada'].includes(
    String(reserva.estado || '').toLowerCase()
  ) && (
    <Link
      className="btn btn-outline-primary btn-sm"
      to={'/mis-citas/reprogramar/' + reserva.id}
      aria-label={'Reprogramar reserva ' + reserva.id}
    >
      Reprogramar
    </Link>
  )}
</div>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  )
}

export default HistorialReservas
