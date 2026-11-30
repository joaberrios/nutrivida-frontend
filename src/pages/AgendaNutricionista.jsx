import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Container, Card, Table, Alert, Spinner, Button
} from 'react-bootstrap'

import PlantillaPublica from '../components/templates/PlantillaPublica'
import { useAutenticacion } from '../hooks/useAutenticacion'
import { useAgendaNutricionista } from '../hooks/useAgendaNutricionista'

function AgendaNutricionista() {
  const navegar = useNavigate()
  const { token, cerrarSesion } = useAutenticacion()
  const { citas, cargando, error, recargarAgenda } =
    useAgendaNutricionista(token)

  useEffect(() => {
    if (error?.estado === 401) {
      cerrarSesion()
      navegar('/login', { replace: true })
    }
  }, [error, cerrarSesion, navegar])

  return (
    <PlantillaPublica>
      <Container className="py-5">
        <h1 className="text-success mb-3">
          Mi agenda nutricional
        </h1>

        <p className="text-muted">
          Consulta las citas asignadas a tu cuenta.
        </p>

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
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}

            <div className="d-flex gap-2 mt-3">
              <Button
                variant="outline-success"
                onClick={recargarAgenda}
                disabled={cargando}
              >
                Actualizar agenda
              </Button>

              <Button as={Link} to="/menu" variant="outline-secondary">
                Volver al menú
              </Button>
            </div>
          </Card.Body>
        </Card>
      </Container>
    </PlantillaPublica>
  )
}

export default AgendaNutricionista