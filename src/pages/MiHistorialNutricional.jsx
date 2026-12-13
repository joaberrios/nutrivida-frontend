import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  Container,
  Card,
  Alert,
  Form,
  Spinner,
  Table,
  Button
} from 'react-bootstrap'

import PlantillaPublica from '../components/templates/PlantillaPublica'
import GraficoProgresoPeso from '../components/molecules/GraficoProgresoPeso'
import PlanAlimenticioPaciente from '../components/organisms/PlanAlimenticioPaciente'

import { useAutenticacion } from '../hooks/useAutenticacion'

import {
  listarFichasPaciente
} from '../services/fichasClinicasService'

import {
  listarMedicionesPaciente
} from '../services/medicionesNutricionalesService'

function MiHistorialNutricional() {
  const navegar = useNavigate()
  const { token, cerrarSesion } = useAutenticacion()

  const [fichas, setFichas] = useState([])
  const [idFicha, setIdFicha] = useState('')
  const [mediciones, setMediciones] = useState([])
  const medicionesVisibles = token && idFicha ? mediciones : []

  const [cargandoFichas, setCargandoFichas] = useState(true)
  const [cargandoMediciones, setCargandoMediciones] = useState(false)

  const [errorFichas, setErrorFichas] = useState('')
  const [errorMediciones, setErrorMediciones] = useState('')

  // Consultar solamente las fichas del paciente autenticado.
  useEffect(() => {
    if (!token) return

    const controlador = new AbortController()

    async function cargarFichas() {
      setCargandoFichas(true)
      setErrorFichas('')

      try {
        const respuesta = await listarFichasPaciente(
          token,
          controlador.signal
        )

        if (controlador.signal.aborted) return

        const lista = Array.isArray(respuesta?.fichas)
          ? respuesta.fichas
          : []

        setFichas(lista)
        setIdFicha(
          lista.length > 0 ? String(lista[0].id) : ''
        )

      } catch (errorSolicitud) {
        if (controlador.signal.aborted) return

        if (errorSolicitud?.estado === 401) {
          cerrarSesion()
          navegar('/login', { replace: true })
          return
        }

        setErrorFichas(
          errorSolicitud?.message ||
          'No fue posible consultar tu historial clÃ­nico.'
        )
      } finally {
        if (!controlador.signal.aborted) {
          setCargandoFichas(false)
        }
      }
    }

    cargarFichas()

    return () => controlador.abort()
  }, [token, cerrarSesion, navegar])

  // Obtener las mediciones de la ficha seleccionada.
  useEffect(() => {
    if (!token || !idFicha) return

    const controlador = new AbortController()

    async function cargarMediciones() {
      setCargandoMediciones(true)
      setErrorMediciones('')
      setMediciones([])

      try {
        const respuesta = await listarMedicionesPaciente(
          idFicha,
          token,
          controlador.signal
        )

        if (controlador.signal.aborted) return

        setMediciones(
          Array.isArray(respuesta?.mediciones)
            ? respuesta.mediciones
            : []
        )

      } catch (errorSolicitud) {
        if (controlador.signal.aborted) return

        if (errorSolicitud?.estado === 401) {
          cerrarSesion()
          navegar('/login', { replace: true })
          return
        }

        setErrorMediciones(
          errorSolicitud?.message ||
          'No fue posible consultar tus mediciones.'
        )
      } finally {
        if (!controlador.signal.aborted) {
          setCargandoMediciones(false)
        }
      }
    }

    cargarMediciones()

    return () => controlador.abort()
  }, [idFicha, token, cerrarSesion, navegar])

  const fichaSeleccionada = fichas.find(
    ficha => String(ficha.id) === idFicha
  )

  return (
    <PlantillaPublica>
      <Container className="py-5">
        <h1 className="text-success mb-3">
          Mi historial nutricional
        </h1>

        <p className="text-muted">
          Consulta tus fichas clÃ­nicas, mediciones
          y evoluciÃ³n nutricional.
        </p>

        <Button
          as={Link}
          to="/menu"
          variant="outline-secondary"
          className="mb-4"
        >
          Volver al menÃº
        </Button>

        {errorFichas && (
          <Alert variant="danger" role="alert">
            {errorFichas}
          </Alert>
        )}

        {cargandoFichas ? (
          <div className="text-center py-5" role="status">
            <Spinner animation="border" variant="success" />
            <p className="mt-2">
              Cargando tu historial...
            </p>
          </div>
        ) : fichas.length === 0 ? (
          <Alert variant="info">
            AÃºn no tienes fichas clÃ­nicas registradas.
            Cuando tu nutricionista registre una ficha,
            podrÃ¡s consultarla aquÃ­.
          </Alert>
        ) : (
          <>
            <Card className="shadow-sm mb-4">
              <Card.Body>
                <Form.Group controlId="seleccionarFicha">
                  <Form.Label>
                    Selecciona una ficha clÃ­nica
                  </Form.Label>

                  <Form.Select
                    value={idFicha}
                    onChange={evento =>
                      setIdFicha(evento.target.value)
                    }
                  >
                    {fichas.map(ficha => (
                      <option
                        key={ficha.id}
                        value={ficha.id}
                      >
                        Ficha #{ficha.id} â€” {ficha.nutricionista}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Card.Body>
            </Card>

            {fichaSeleccionada && (
              <Card className="shadow-sm mb-4">
                <Card.Body>
                  <h2 className="h5 text-success mb-3">
                    Mi ficha clÃ­nica
                  </h2>

                  <p>
                    <strong>Nutricionista:</strong>{' '}
                    {fichaSeleccionada.nutricionista}
                  </p>

                  <h3 className="h6">Antecedentes</h3>
                  <p className="text-break">
                    {fichaSeleccionada.antecedentes ||
                      'Sin antecedentes registrados.'}
                  </p>

                  <h3 className="h6">Objetivos nutricionales</h3>
                  <p className="text-break">
                    {fichaSeleccionada.objetivos}
                  </p>

                  <h3 className="h6">Observaciones</h3>
                  <p className="text-break mb-0">
                    {fichaSeleccionada.observaciones ||
                      'Sin observaciones registradas.'}
                  </p>
                </Card.Body>
              </Card>
            )}

            {idFicha && (
              <PlanAlimenticioPaciente idFicha={idFicha} />
            )}

            {errorMediciones && (
              <Alert variant="danger" role="alert">
                {errorMediciones}
              </Alert>
            )}

            {cargandoMediciones ? (
              <div className="text-center py-4" role="status">
                <Spinner animation="border" variant="success" />
                <p>Cargando mediciones...</p>
              </div>
            ) : !errorMediciones && (
              <>
                <div className="mb-4">
                  <GraficoProgresoPeso
                    mediciones={medicionesVisibles}
                  />
                </div>

                <Card className="shadow-sm">
                  <Card.Body>
                    <h2 className="h5 text-success mb-3">
                      Historial de mediciones
                    </h2>

                    {medicionesVisibles.length === 0 ? (
                      <Alert variant="info" className="mb-0">
                        TodavÃ­a no tienes mediciones
                        registradas en esta ficha.
                      </Alert>
                    ) : (
                      <Table responsive striped hover>
                        <thead>
                          <tr>
                            <th>Fecha</th>
                            <th>Peso (kg)</th>
                            <th>Talla (cm)</th>
                            <th>Cintura (cm)</th>
                            <th>Observaciones</th>
                          </tr>
                        </thead>

                        <tbody>
                          {medicionesVisibles.map(medicion => (
                            <tr key={medicion.id}>
                              <td>{medicion.fecha_medicion}</td>
                              <td>{medicion.peso_kg}</td>
                              <td>{medicion.talla_cm}</td>
                              <td>{medicion.cintura_cm}</td>
                              <td>
                                {medicion.observaciones || 'â€”'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    )}
                  </Card.Body>
                </Card>
              </>
            )}
          </>
        )}
      </Container>
    </PlantillaPublica>
  )
}

export default MiHistorialNutricional

