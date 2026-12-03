import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Container,
  Card,
  Alert,
  Button,
  Spinner
} from 'react-bootstrap'

import PlantillaPublica from '../components/templates/PlantillaPublica'
import FormularioReprogramacionPaciente from '../components/organisms/FormularioReprogramacionPaciente'
import { useAutenticacion } from '../hooks/useAutenticacion'
import { useReservas } from '../hooks/useReservas'
import { reprogramarReservaPaciente } from '../services/reservasService'

// Reprogramar exclusivamente una cita del paciente autenticado.
function ReprogramarCita() {
  const { id } = useParams()
  const navegar = useNavigate()
  const { token, cerrarSesion } = useAutenticacion()

  const {
    reservas,
    cargando,
    error,
    recargarReservas
  } = useReservas(token)

  const [guardando, setGuardando] = useState(false)
  const [errorOperacion, setErrorOperacion] = useState('')
  const [confirmacion, setConfirmacion] = useState(null)

  const idValido =
    /^[1-9][0-9]*$/.test(id || '') &&
    Number.isSafeInteger(Number(id)) &&
    Number(id) <= 2147483647

  const reserva = idValido
    ? reservas.find(cita => String(cita.id) === id)
    : null

  useEffect(() => {
    if (error?.estado === 401) {
      cerrarSesion()
      navegar('/login', { replace: true })
    }
  }, [error, cerrarSesion, navegar])

  async function confirmarReprogramacion(datos) {
    if (!reserva || guardando) return

    setGuardando(true)
    setErrorOperacion('')

    try {
      const resultado = await reprogramarReservaPaciente(
        reserva.id,
        token,
        datos
      )

      if (!resultado?.reserva) {
        throw new Error(
          'No se recibio la confirmacion del nuevo horario.'
        )
      }

      setConfirmacion(resultado.reserva)
      recargarReservas()

    } catch (errorSolicitud) {
      if (errorSolicitud.estado === 401) {
        cerrarSesion()
        navegar('/login', { replace: true })
        return
      }

      setErrorOperacion(
        errorSolicitud.message ||
        'No se pudo reprogramar la cita.'
      )

    } finally {
      setGuardando(false)
    }
  }

  const estado = String(reserva?.estado || '').toLowerCase()
  const permiteReprogramar = ['pendiente', 'confirmada']
    .includes(estado)

  return (
    <PlantillaPublica>
      <Container className="py-5">
        <h1 className="text-success mb-4">
          Reprogramar cita
        </h1>

        <Card className="shadow-sm mx-auto"
          style={{ maxWidth: '700px' }}>
          <Card.Body>

            {confirmacion ? (
              <Alert variant="success" role="status">
                <h2 className="h5">
                  Cita reprogramada correctamente
                </h2>

                <p>
                  Nueva fecha: {confirmacion.fecha_reserva}
                </p>

                <p>
                  Nueva hora: {confirmacion.hora_reserva}
                </p>

                <p>
                  Estado: {confirmacion.estado}
                </p>

                <Button
                  as={Link}
                  to="/mis-citas"
                  variant="success"
                >
                  Volver a Mis citas
                </Button>
              </Alert>

            ) : cargando ? (
              <div className="text-center py-4" role="status">
                <Spinner animation="border" variant="success" />
                <p>Cargando reserva...</p>
              </div>

            ) : error ? (
              <Alert variant="danger">
                <p>{error.message}</p>
                <Button
                  variant="outline-danger"
                  onClick={recargarReservas}
                >
                  Reintentar
                </Button>
              </Alert>

            ) : !reserva ? (
              <Alert variant="warning">
                No se encontro una reserva propia con ese numero.
              </Alert>

            ) : !permiteReprogramar ? (
              <Alert variant="warning">
                Esta reserva no permite reprogramacion.
              </Alert>

            ) : (
              <>
                <p>
                  Reserva: {reserva.id}
                </p>

                <p>
                  Servicio: {reserva.servicio}
                </p>

                <p>
                  Nutricionista: {reserva.nutricionista}
                </p>

                <FormularioReprogramacionPaciente
                  reserva={reserva}
                  alConfirmar={confirmarReprogramacion}
                  alCancelar={() => navegar('/mis-citas')}
                  guardando={guardando}
                  error={errorOperacion}
                />
              </>
            )}

            {!confirmacion && (
              <Button
                as={Link}
                to="/mis-citas"
                variant="outline-secondary"
                className="mt-3"
                disabled={guardando}
              >
                Volver a Mis citas
              </Button>
            )}
          </Card.Body>
        </Card>
      </Container>
    </PlantillaPublica>
  )
}

export default ReprogramarCita
