import { Alert, Card } from 'react-bootstrap'

const ANCHO = 640
const ALTO = 220
const IZQUIERDA = 55
const DERECHA = 20
const ARRIBA = 20
const ABAJO = 45

const formatoNumero = new Intl.NumberFormat('es-CL', {
  maximumFractionDigits: 2
})

// Mostrar la evolucion real del peso sin librerias externas.
function GraficoProgresoPeso({ mediciones = [] }) {
  const puntos = mediciones
    .map(medicion => ({
      id: medicion.id,
      fecha: medicion.fecha_medicion,
      peso: Number(medicion.peso_kg)
    }))
    .filter(punto =>
      Number.isFinite(punto.peso) &&
      punto.peso > 0 &&
      /^\d{4}-\d{2}-\d{2}$/.test(punto.fecha)
    )
    .sort((primero, segundo) =>
      primero.fecha.localeCompare(segundo.fecha) ||
      Number(primero.id) - Number(segundo.id)
    )

  if (puntos.length < 2) {
    return (
      <Alert variant="info" className="mb-0">
        Se necesitan al menos dos mediciones para
        mostrar la evolución del peso.
      </Alert>
    )
  }

  const pesos = puntos.map(punto => punto.peso)
  const minimo = Math.min(...pesos)
  const maximo = Math.max(...pesos)

  const margen = Math.max((maximo - minimo) * 0.15, 0.5)
  const limiteInferior = Math.max(0, minimo - margen)
  const limiteSuperior = maximo + margen

  const anchoUtil = ANCHO - IZQUIERDA - DERECHA
  const altoUtil = ALTO - ARRIBA - ABAJO

  function coordenadaX(indice) {
    return IZQUIERDA +
      (indice / (puntos.length - 1)) * anchoUtil
  }

  function coordenadaY(peso) {
    return ARRIBA +
      ((limiteSuperior - peso) /
        (limiteSuperior - limiteInferior)) * altoUtil
  }

  const linea = puntos
    .map((punto, indice) =>
      `${coordenadaX(indice)},${coordenadaY(punto.peso)}`
    )
    .join(' ')

  const primero = puntos[0]
  const ultimo = puntos[puntos.length - 1]
  const diferencia = ultimo.peso - primero.peso

  return (
    <Card className="shadow-sm">
      <Card.Body>
        <h2 className="h5 text-success">
          Evolución del peso
        </h2>

        <p className="text-muted">
          Primera medición: {formatoNumero.format(primero.peso)} kg.
          Última medición: {formatoNumero.format(ultimo.peso)} kg.
          Variación: {diferencia > 0 ? '+' : ''}
          {formatoNumero.format(diferencia)} kg.
        </p>

        <svg
          viewBox={`0 0 ${ANCHO} ${ALTO}`}
          width="100%"
          role="img"
          aria-label="Gráfico de evolución del peso en kilogramos"
        >
          <title>Evolución del peso</title>

          <desc>
            Peso inicial de {primero.peso} kilogramos y
            peso final de {ultimo.peso} kilogramos.
          </desc>

          {[0, 0.5, 1].map(fraccion => {
            const valor = limiteInferior +
              (limiteSuperior - limiteInferior) * fraccion

            const y = coordenadaY(valor)

            return (
              <g key={fraccion}>
                <line
                  x1={IZQUIERDA}
                  y1={y}
                  x2={ANCHO - DERECHA}
                  y2={y}
                  stroke="#dee2e6"
                />

                <text
                  x={IZQUIERDA - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="13"
                  fill="currentColor"
                >
                  {formatoNumero.format(valor)}
                </text>
              </g>
            )
          })}

          <polyline
            points={linea}
            fill="none"
            stroke="#198754"
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {puntos.map((punto, indice) => (
            <circle
              key={punto.id}
              cx={coordenadaX(indice)}
              cy={coordenadaY(punto.peso)}
              r="5"
              fill="#198754"
            >
              <title>
                {punto.fecha}: {punto.peso} kg
              </title>
            </circle>
          ))}

          <text
            x={IZQUIERDA}
            y={ALTO - 12}
            textAnchor="start"
            fontSize="13"
            fill="currentColor"
          >
            {primero.fecha}
          </text>

          <text
            x={ANCHO - DERECHA}
            y={ALTO - 12}
            textAnchor="end"
            fontSize="13"
            fill="currentColor"
          >
            {ultimo.fecha}
          </text>
        </svg>

        <p className="small text-muted mb-0">
          Los valores corresponden a las mediciones
          registradas por tu nutricionista.
        </p>
      </Card.Body>
    </Card>
  )
}

export default GraficoProgresoPeso