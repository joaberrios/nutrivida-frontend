import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Container,
  Card,
  Button,
  Alert,
  Spinner
} from 'react-bootstrap'

import TablaReservasAdmin from '../components/organisms/TablaReservasAdmin'
import FiltroEstadoReservas from '../components/molecules/FiltroEstadoReservas'
import FormularioBusquedaReservas from '../components/molecules/FormularioBusquedaReservas'
import { useAutenticacion } from '../hooks/useAutenticacion'
import { useAdministracionReservas } from '../hooks/useAdministracionReservas'

// Pantalla exclusiva de administracion de reservas.
function AdminReservas() {
  const navegar = useNavigate()
  const { token, cerrarSesion } = useAutenticacion()

  const {
    reservas,
    pagina,
    estadoFiltro,
    pacienteFiltro,
    fechaFiltro,
    total,
    totalPaginas,
    cargando,
    error,
    cambiarEstadoFiltro,
    aplicarBusqueda,
    recargarReservas,
    paginaSiguiente,
    paginaAnterior
  } = useAdministracionReservas(token)

  useEffect(() => {
    if (error?.estado === 401) {
      cerrarSesion()
      navegar('/login', { replace: true })
    }
  }, [error, cerrarSesion, navegar])

  return (
    <Container className="py-5">
      <Button
        as={Link}
        to="/menu"
        variant="outline-success"
        className="mb-3"
      >
        Volver al menú
      </Button>

      <h1 className="text-success mb-3">
        Administración de reservas
      </h1>

      <p className="text-muted">
        Consulta las citas registradas en NutriVida.
      </p>

      <Card className="shadow-sm">
        <Card.Body>
          <h4 className="text-success">
            Reservas de la clínica
          </h4>

          <FiltroEstadoReservas
            estado={estadoFiltro}
            cambiarEstado={cambiarEstadoFiltro}
            deshabilitado={cargando}
          />

          <FormularioBusquedaReservas
            pacienteInicial={pacienteFiltro}
            fechaInicial={fechaFiltro}
            aplicarBusqueda={aplicarBusqueda}
            cargando={cargando}
          />

          {cargando ? (
            <div className="text-center py-4" role="status">
              <Spinner animation="border" variant="success" />
              <p>Cargando reservas...</p>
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
              No hay reservas disponibles en esta página.
            </Alert>
          ) : (
            <TablaReservasAdmin reservas={reservas} />
          )}

          {!error && (
            <>
              <p className="text-muted mt-3">
                Total de reservas: {total}
              </p>

              <div className="d-flex align-items-center gap-3 flex-wrap">
                <Button
                  variant="outline-success"
                  disabled={cargando || pagina <= 1}
                  onClick={paginaAnterior}
                >
                  Anterior
                </Button>

                <span>
                  Página {pagina} de {Math.max(1, totalPaginas)}
                </span>

                <Button
                  variant="outline-success"
                  disabled={cargando || pagina >= totalPaginas}
                  onClick={paginaSiguiente}
                >
                  Siguiente
                </Button>

                <Button
                  variant="success"
                  disabled={cargando}
                  onClick={recargarReservas}
                >
                  Actualizar
                </Button>
              </div>
            </>
          )}
        </Card.Body>
      </Card>
    </Container>
  )
}

export default AdminReservas