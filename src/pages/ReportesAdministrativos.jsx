import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Alert,
  Spinner
} from 'react-bootstrap'

import { useAutenticacion } from '../hooks/useAutenticacion'
import { obtenerResumenAdministrativo } from '../services/reportesAdministrativosService'

// Mostrar los indicadores exclusivos de administracion.
function ReportesAdministrativos() {
  const navegar = useNavigate()
  const { token, cerrarSesion } = useAutenticacion()

  const [resumen, setResumen] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    if (!token) return

    const controlador = new AbortController()

    async function cargarReportes() {
      setCargando(true)
      setError('')

      try {
        const respuesta = await obtenerResumenAdministrativo(
          token,
          controlador.signal
        )

        if (controlador.signal.aborted) return

        if (!respuesta?.resumen) {
          throw new Error('Respuesta de reportes no valida.')
        }

        setResumen(respuesta.resumen)
      } catch (errorSolicitud) {
        if (controlador.signal.aborted) return

        if (errorSolicitud?.estado === 401) {
          cerrarSesion()
          navegar('/login', { replace: true })
          return
        }

        setError(
          errorSolicitud?.message ||
          'No fue posible cargar los reportes.'
        )
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false)
        }
      }
    }

    cargarReportes()

    return () => controlador.abort()
  }, [token, revision, cerrarSesion, navegar])

  const indicadores = resumen ? [
    {
      titulo: 'Total de reservas',
      valor: resumen.totalReservas,
      color: 'success'
    },
    {
      titulo: 'Pendientes',
      valor: resumen.pendientes,
      color: 'warning'
    },
    {
      titulo: 'Confirmadas',
      valor: resumen.confirmadas,
      color: 'success'
    },
    {
      titulo: 'Canceladas',
      valor: resumen.canceladas,
      color: 'danger'
    },
    {
      titulo: 'Proximas citas confirmadas',
      valor: resumen.proximasConfirmadas,
      color: 'primary'
    }
  ] : []

  const formatoMoneda = new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0
  })

  return (
    <Container className="py-5">
      <Button
        as={Link}
        to="/menu"
        variant="outline-success"
        className="mb-4"
      >
        Volver al menu
      </Button>

      <h1 className="text-success mb-3">
        Reportes administrativos
      </h1>

      <p className="text-muted">
        Resumen general de las reservas de NutriVida.
      </p>

      <Button
        variant="success"
        className="mb-4"
        disabled={cargando}
        onClick={() => setRevision(actual => actual + 1)}
      >
        Actualizar reportes
      </Button>

      {error && (
        <Alert variant="danger" role="alert">
          {error}
        </Alert>
      )}

      {cargando ? (
        <div className="text-center py-5" role="status">
          <Spinner animation="border" variant="success" />
          <p>Cargando indicadores...</p>
        </div>
      ) : resumen ? (
        <>
          <Row className="g-3 mb-4">
            {indicadores.map(indicador => (
              <Col md={6} lg={4} key={indicador.titulo}>
                <Card className="h-100 shadow-sm">
                  <Card.Body>
                    <Card.Title className="h6 text-muted">
                      {indicador.titulo}
                    </Card.Title>

                    <p className={`display-6 fw-bold text-${indicador.color} mb-0`}>
                      {indicador.valor ?? 0}
                    </p>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>

          <Card className="shadow-sm">
            <Card.Body>
              <Card.Title className="text-success">
                Monto estimado de reservas confirmadas
              </Card.Title>

              <p className="display-6 fw-bold mb-2">
                {formatoMoneda.format(
                  resumen.montoEstimadoConfirmadas ?? 0
                )}
              </p>

              <p className="text-muted mb-0">
                Este monto corresponde al valor registrado
                en las reservas confirmadas. No representa
                necesariamente pagos recibidos.
              </p>
            </Card.Body>
          </Card>
        </>
      ) : (
        !error && (
          <Alert variant="info">
            No hay informacion disponible.
          </Alert>
        )
      )}
    </Container>
  )
}

export default ReportesAdministrativos