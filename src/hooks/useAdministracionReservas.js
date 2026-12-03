import { useEffect, useState } from 'react'
import { listarReservasAdministracion } from '../services/administracionReservasService'

// Administrar los filtros y la paginacion de reservas.
export function useAdministracionReservas(token) {
  const [reservas, setReservas] = useState([])
  const [pagina, setPagina] = useState(1)
  const [estadoFiltro, setEstadoFiltro] = useState('todas')
  const [pacienteFiltro, setPacienteFiltro] = useState('')
  const [fechaFiltro, setFechaFiltro] = useState('')
  const [total, setTotal] = useState(0)
  const [totalPaginas, setTotalPaginas] = useState(0)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    const controlador = new AbortController()

    async function cargarReservas() {
      setCargando(true)
      setError(null)

      try {
        if (!token) {
          const errorSesion = new Error('Debes iniciar sesion.')
          errorSesion.estado = 401
          throw errorSesion
        }

        const resultado = await listarReservasAdministracion(
          token,
          pagina,
          estadoFiltro,
          pacienteFiltro,
          fechaFiltro,
          controlador.signal
        )

        if (!resultado || !Array.isArray(resultado.reservas)) {
          throw new Error('El servidor devolvio reservas invalidas.')
        }

        if (!controlador.signal.aborted) {
          setReservas(resultado.reservas)
          setTotal(resultado.total)
          setTotalPaginas(resultado.totalPaginas)
        }
      } catch (errorSolicitud) {
        if (!controlador.signal.aborted) {
          setReservas([])
          setTotal(0)
          setTotalPaginas(0)
          setError(errorSolicitud)
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false)
        }
      }
    }

    cargarReservas()

    return () => controlador.abort()
  }, [
    token,
    pagina,
    estadoFiltro,
    pacienteFiltro,
    fechaFiltro,
    intento
  ])

  // Cambiar el estado y regresar a la primera pagina.
  function cambiarEstadoFiltro(nuevoEstado) {
    if (!['todas', 'pendiente', 'confirmada', 'cancelada']
      .includes(nuevoEstado)) return

    setPagina(1)
    setEstadoFiltro(nuevoEstado)
  }

  // Aplicar la busqueda cuando el administrador la confirme.
  function aplicarBusqueda(paciente, fecha) {
    setPagina(1)
    setPacienteFiltro(paciente.trim())
    setFechaFiltro(fecha)
  }

  function recargarReservas() {
    setIntento(anterior => anterior + 1)
  }

  function paginaSiguiente() {
    if (!cargando && pagina < totalPaginas) {
      setPagina(anterior => anterior + 1)
    }
  }

  function paginaAnterior() {
    if (!cargando && pagina > 1) {
      setPagina(anterior => anterior - 1)
    }
  }

  return {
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
  }
}