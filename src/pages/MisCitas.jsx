import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Container,
  Card,
  Button,
  Alert,
  Spinner,
  Modal
} from 'react-bootstrap'

import PlantillaPublica from '../components/templates/PlantillaPublica'
import HistorialReservas from '../components/organisms/HistorialReservas'
import AvisosCitasProximas from '../components/molecules/AvisosCitasProximas'
import { useAutenticacion } from '../hooks/useAutenticacion'
import { useReservas } from '../hooks/useReservas'
import { cancelarReservaPaciente } from '../services/reservasService'

function MisCitas() {
  const navegar = useNavigate()
  const { token, cerrarSesion } = useAutenticacion()

  const {
    reservas,
    cargando,
    error,
    recargarReservas
  } = useReservas(token)

  const [reservaSeleccionada, setReservaSeleccionada] = useState(null)
  const [procesando, setProcesando] = useState(false)
  const [mensajeExito, setMensajeExito] = useState('')
  const [mensajeError, setMensajeError] = useState('')

  useEffect(() => {
    if (error?.estado === 401) {
      cerrarSesion()
      navegar('/login', { replace: true })
    }
  }, [error, cerrarSesion, navegar])

  // Solicitar confirmacion antes de cancelar una cita.
  function solicitarCancelacion(reserva) {
    if (procesando) return

    setReservaSeleccionada(reserva)
    setMensajeExito('')
    setMensajeError('')
  }

  // Cerrar la ventana sin cancelar.
  function cerrarVentana() {
    if (!procesando) {
      setReservaSeleccionada(null)
    }
  }

  // Cancelar una reserva mediante la API protegida.
  async function confirmarCancelacion() {
    if (!reservaSeleccionada || procesando) return

    setProcesando(true)
    setMensajeError('')
    setMensajeExito('')

    try {
      await cancelarReservaPaciente(
        reservaSeleccionada.id,
        token
      )

      setReservaSeleccionada(null)
      setMensajeExito('Tu cita fue cancelada correctamente.')

      recargarReservas()

    } catch (errorSolicitud) {
      setReservaSeleccionada(null)

      if (errorSolicitud?.estado === 401) {
        cerrarSesion()
        navegar('/login', { replace: true })
        return
      }

      setMensajeError(
        errorSolicitud?.message ||
        'No fue posible cancelar tu cita.'
      )

      if ([404, 409].includes(errorSolicitud?.estado)) {
        recargarReservas()
      }

    } finally {
      setProcesando(false)
    }
  }

  return (
    <PlantillaPublica>
      <Container className="py-5">

        <h1 className="text-center text-success mb-3">
          Mis citas
        </h1>

        <p className="text-center text-muted mb-4">
          Consulta y administra tus reservas nutricionales.
        </p>

        {mensajeExito && (
          <Alert variant="success" role="status">
            {mensajeExito}
          </Alert>
        )}

        {mensajeError && (
          <Alert variant="danger" role="alert">
            {mensajeError}
          </Alert>
        )}

        {!cargando && !error && (
          <AvisosCitasProximas reservas={reservas} />
        )}

        <Card className="shadow-sm">
          <Card.Body>

            {cargando ? (
              <div className="text-center py-4" role="status">
                <Spinner
                  animation="border"
                  variant="success"
                />
                <p>Cargando tus reservas...</p>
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

            ) : reservas.length === 0 ? (
              <Alert variant="info">
                Todavía no tienes citas registradas.
              </Alert>

            ) : (
              <HistorialReservas
                reservas={reservas}
                alCancelar={solicitarCancelacion}
                procesando={procesando}
              />
            )}

            <div className="d-flex gap-2 flex-wrap mt-3">
              <Button
                variant="success"
                onClick={() => navegar('/nueva-cita')}
              >
                Agendar nueva cita
              </Button>

              <Button
                variant="outline-secondary"
                onClick={() => navegar('/menu')}
              >
                Volver al menú
              </Button>
            </div>

          </Card.Body>
        </Card>

        <Modal
          show={reservaSeleccionada !== null}
          onHide={cerrarVentana}
          centered
          backdrop={procesando ? 'static' : true}
          keyboard={!procesando}
        >
          <Modal.Header closeButton={!procesando}>
            <Modal.Title>
              Cancelar cita
            </Modal.Title>
          </Modal.Header>

          <Modal.Body>
            <p>
              ¿Estás seguro de que deseas cancelar esta cita?
            </p>

            <p className="mb-1">
              Servicio: {reservaSeleccionada?.servicio}
            </p>

            <p className="mb-1">
              Fecha: {String(
                reservaSeleccionada?.fecha_reserva || ''
              ).slice(0, 10)}
            </p>

            <p>
              Hora: {String(
                reservaSeleccionada?.hora_reserva || ''
              ).slice(0, 5)}
            </p>

            <Alert variant="warning" className="mb-0">
              Una cita cancelada no podrá reactivarse.
            </Alert>
          </Modal.Body>

          <Modal.Footer>
            <Button
              variant="secondary"
              disabled={procesando}
              onClick={cerrarVentana}
            >
              Volver
            </Button>

            <Button
              variant="danger"
              disabled={procesando}
              onClick={confirmarCancelacion}
            >
              {procesando
                ? 'Cancelando...'
                : 'Sí, cancelar cita'}
            </Button>
          </Modal.Footer>
        </Modal>

      </Container>
    </PlantillaPublica>
  )
}

export default MisCitas