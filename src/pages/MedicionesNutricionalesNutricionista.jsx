import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Container,
  Row,
  Col,
  Card,
  Alert,
  Spinner,
  Table,
  Button
} from 'react-bootstrap'

import PlantillaPublica from '../components/templates/PlantillaPublica'
import FormularioMedicionNutricional from '../components/organisms/FormularioMedicionNutricional'
import { useAutenticacion } from '../hooks/useAutenticacion'

import {
  obtenerFichaNutricionista
} from '../services/fichasClinicasService'

import {
  registrarMedicion,
  listarMedicionesNutricionista
} from '../services/medicionesNutricionalesService'

// Obtener la fecha local para evitar diferencias horarias.
function obtenerFechaLocal() {
  const fecha = new Date()
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

function obtenerFormularioInicial() {
  return {
    fecha_medicion: obtenerFechaLocal(),
    peso_kg: '',
    talla_cm: '',
    cintura_cm: '',
    observaciones: ''
  }
}

function MedicionesNutricionalesNutricionista() {
  const { id } = useParams()
  const navegar = useNavigate()

  const { token, cerrarSesion } = useAutenticacion()

  const [ficha, setFicha] = useState(null)
  const [mediciones, setMediciones] = useState([])
  const [datos, setDatos] = useState(obtenerFormularioInicial)
  const [cargando, setCargando] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  // Consultar la ficha y sus mediciones desde PostgreSQL.
  useEffect(() => {
    const controlador = new AbortController()

    async function cargar() {
      setCargando(true)
      setError('')

      try {
        const [respuestaFicha, respuestaMediciones] =
          await Promise.all([
            obtenerFichaNutricionista(
              id,
              token,
              controlador.signal
            ),
            listarMedicionesNutricionista(
              id,
              token,
              controlador.signal
            )
          ])

        if (controlador.signal.aborted) return

        setFicha(respuestaFicha.ficha)

        setMediciones(
          Array.isArray(respuestaMediciones.mediciones)
            ? respuestaMediciones.mediciones
            : []
        )
      } catch (errorSolicitud) {
        if (controlador.signal.aborted) return

        if (errorSolicitud?.estado === 401) {
          cerrarSesion()
          navegar('/login', { replace: true })
          return
        }

        setError(
          errorSolicitud?.message ||
          'No fue posible consultar las mediciones.'
        )
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false)
        }
      }
    }

    cargar()

    return () => controlador.abort()
  }, [id, token, cerrarSesion, navegar])

  function cambiarCampo(campo, valor) {
    setDatos(actual => ({
      ...actual,
      [campo]: valor
    }))
  }

  // Guardar una medicion mediante la API protegida.
  async function guardarMedicion(evento) {
    evento.preventDefault()

    if (procesando) return

    setProcesando(true)
    setError('')
    setMensaje('')

    try {
      await registrarMedicion(id, datos, token)

      const respuesta = await listarMedicionesNutricionista(
        id,
        token
      )

      setMediciones(
        Array.isArray(respuesta.mediciones)
          ? respuesta.mediciones
          : []
      )

      setDatos(obtenerFormularioInicial())
      setMensaje('Medición registrada correctamente.')
    } catch (errorSolicitud) {
      if (errorSolicitud?.estado === 401) {
        cerrarSesion()
        navegar('/login', { replace: true })
        return
      }

      setError(
        errorSolicitud?.message ||
        'No fue posible registrar la medición.'
      )
    } finally {
      setProcesando(false)
    }
  }

  return (
    <PlantillaPublica>
      <Container className="py-5">
        <h1 className="text-success mb-3">
          Mediciones nutricionales
        </h1>

        <Button
          as={Link}
          to="/nutricionista/fichas"
          variant="outline-secondary"
          className="mb-4"
        >
          Volver a fichas clínicas
        </Button>

        {error && (
          <Alert variant="danger" role="alert">
            {error}
          </Alert>
        )}

        {mensaje && (
          <Alert variant="success" role="status">
            {mensaje}
          </Alert>
        )}

        {cargando ? (
          <div className="text-center py-5" role="status">
            <Spinner animation="border" variant="success" />
            <p className="mt-2">
              Cargando información nutricional...
            </p>
          </div>
        ) : ficha ? (
          <>
            <Card className="mb-4 shadow-sm">
              <Card.Body>
                <h2 className="h5 text-success">
                  Ficha clínica #{ficha.id}
                </h2>

                <p className="mb-1">
                  Paciente #{ficha.paciente_id}
                </p>

                <p className="mb-0">
                  Objetivos: {ficha.objetivos}
                </p>
              </Card.Body>
            </Card>

            <Row className="g-4">
              <Col lg={5}>
                <FormularioMedicionNutricional
                  datos={datos}
                  procesando={procesando}
                  alCambiar={cambiarCampo}
                  alGuardar={guardarMedicion}
                />
              </Col>

              <Col lg={7}>
                <Card className="shadow-sm">
                  <Card.Body>
                    <h2 className="h5 text-success mb-3">
                      Historial de mediciones
                    </h2>

                    {mediciones.length === 0 ? (
                      <Alert variant="info" className="mb-0">
                        Este paciente todavía no tiene mediciones.
                      </Alert>
                    ) : (
                      <Table responsive striped hover>
                        <thead>
                          <tr>
                            <th>Fecha</th>
                            <th>Peso</th>
                            <th>Talla</th>
                            <th>Cintura</th>
                            <th>Observaciones</th>
                          </tr>
                        </thead>

                        <tbody>
                          {mediciones.map(medicion => (
                            <tr key={medicion.id}>
                              <td>{medicion.fecha_medicion}</td>
                              <td>{medicion.peso_kg} kg</td>
                              <td>{medicion.talla_cm} cm</td>
                              <td>{medicion.cintura_cm} cm</td>
                              <td>{medicion.observaciones || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    )}
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </>
        ) : (
          <Alert variant="warning">
            No se encontró una ficha clínica disponible.
          </Alert>
        )}
      </Container>
    </PlantillaPublica>
  )
}

export default MedicionesNutricionalesNutricionista