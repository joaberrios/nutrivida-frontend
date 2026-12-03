import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Container, Card, Table, Alert, Spinner, Button, Modal
} from 'react-bootstrap'

import PlantillaPublica from '../components/templates/PlantillaPublica'
import AccionesReserva from '../components/molecules/AccionesReserva'

import { useAutenticacion } from '../hooks/useAutenticacion'
import { useAgendaNutricionista } from '../hooks/useAgendaNutricionista'
import { actualizarEstadoReserva } from '../services/estadoReservaService'

function AgendaNutricionista() {
  const navegar = useNavigate()

  const { token, cerrarSesion } = useAutenticacion()

  const { citas, cargando, error, recargarAgenda } =
    useAgendaNutricionista(token)

  const [idProcesando, setIdProcesando] = useState(null)
  const [reservaCancelar, setReservaCancelar] = useState(null)
  const [mensajeAccion, setMensajeAccion] = useState('')
  const [errorAccion, setErrorAccion] = useState('')

  useEffect(() => {
    if (error?.estado === 401) {
      cerrarSesion()
      navegar('/login', { replace: true })
    }
  }, [error, cerrarSesion, navegar])

  // Actualizar una reserva mediante el backend.
  async function cambiarEstado(idReserva, nuevoEstado) {
    if (idProcesando !== null) return

    setIdProcesando(idReserva)
    setMensajeAccion('')
    setErrorAccion('')

    try {
      await actualizarEstadoReserva(
        idReserva,
        nuevoEstado,
        token
      )

      setMensajeAccion(
        nuevoEstado === 'confirmada'
          ? 'La cita fue confirmada correctamente.'
          : 'La cita fue cancelada correctamente.'
      )

      setReservaCancelar(null)
      recargarAgenda()

    } catch (errorSolicitud) {
      if (errorSolicitud?.estado === 401) {
        cerrarSesion()
        navegar('/login', { replace: true })
        return
      }

      setErrorAccion(
        errorSolicitud?.message ||
        'No fue posible actualizar la cita.'
      )

      if ([404, 409].includes(errorSolicitud?.estado)) {
        recargarAgenda()
      }

    } finally {
      setIdProcesando(null)
    }
  }

  // Mostrar confirmación antes de cancelar.
  function solicitarCancelacion(cita) {
    if (idProcesando !== null) return

    setReservaCancelar(cita)
    setMensajeAccion('')
    setErrorAccion('')
  }

  function cerrarConfirmacion() {
    if (idProcesando === null) {
      setReservaCancelar(null)
    }
  }

  return (
    <PlantillaPublica>
      <Container className="py-5">
        <h1 className="text-success mb-3">
          Mi agenda nutricional
        </h1>

        <p className="text-muted">
          Consulta, confirma y cancela las citas asignadas a tu cuenta.
        </p>

        {mensajeAccion && (
          <Alert variant="success" role="status">
            {mensajeAccion}
          </Alert>
        )}

        {errorAccion && (
          <Alert variant="danger" role="alert">
            {errorAccion}
          </Alert>
        )}

        <Card className="shadow-sm">
          <Card.Body>
            {cargando ? (
              <div className="text-center py-4" role="status">
                <Spinner animation="border" variant="success" />
                <p>Cargando agenda...</p>
              </div>
            ) : error ? (
              <Alert variant="danger">
                <p>{error.message}</p>

                <Button
                  variant="outline-danger"
                  onClick={recargarAgenda}
                >
                  Reintentar
                </Button>
              </Alert>
            ) : citas.length === 0 ? (
              <Alert variant="info">
                No tienes citas asignadas.
              </Alert>
            ) : (
              <Table responsive striped bordered hover>
                <thead>
                  <tr>
                    <th>Reserva</th>
                    <th>Paciente</th>
                    <th>Servicio</th>
                    <th>Fecha</th>
                    <th>Hora</th>
                    <th>Duración</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {citas.map(cita => (
                    <tr key={cita.id}>
                      <td>{cita.id}</td>
                      <td>{cita.paciente}</td>
                      <td>{cita.servicio}</td>
                      <td>{cita.fecha_reserva}</td>
                      <td>{cita.hora_reserva}</td>
                      <td>{cita.duracion_minutos} min</td>
                      <td>{cita.estado}</td>

                      <td>
                        <AccionesReserva
                          cita={cita}
                          procesando={idProcesando !== null}
                          onConfirmar={id =>
                            cambiarEstado(id, 'confirmada')
                          }
                          onCancelar={solicitarCancelacion}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}

            <div className="d-flex gap-2 mt-3">
              <Button
                variant="outline-success"
                onClick={recargarAgenda}
                disabled={cargando || idProcesando !== null}
              >
                Actualizar agenda
              </Button>

              <Button
                as={Link}
                to="/menu"
                variant="outline-secondary"
              >
                Volver al menú
              </Button>
            </div>
          </Card.Body>
        </Card>

        <Modal
          show={reservaCancelar !== null}
          onHide={cerrarConfirmacion}
          centered
          backdrop={idProcesando !== null ? 'static' : true}
          keyboard={idProcesando === null}
        >
          <Modal.Header closeButton={idProcesando === null}>
            <Modal.Title>Cancelar cita</Modal.Title>
          </Modal.Header>

          <Modal.Body>
            ¿Estás seguro de que deseas cancelar la cita
            de {reservaCancelar?.paciente}?

            <p className="text-muted mt-2 mb-0">
              El horario volverá a quedar disponible
              para otros pacientes.
            </p>
          </Modal.Body>

          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={cerrarConfirmacion}
              disabled={idProcesando !== null}
            >
              Volver
            </Button>

            <Button
              variant="danger"
              disabled={idProcesando !== null}
              onClick={() => {
                if (reservaCancelar) {
                  cambiarEstado(
                    reservaCancelar.id,
                    'cancelada'
                  )
                }
              }}
            >
              {idProcesando !== null
                ? 'Cancelando...'
                : 'Sí, cancelar cita'}
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </PlantillaPublica>
  )
}

export default AgendaNutricionista
