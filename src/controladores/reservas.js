const { leerCriterios } = require("../servicios/criterios-reservas");

function crearControladorReservas(servicioReservas) {
  function inicio(req, res) {
    res.render("inicio", {
      titulo: "Salas de estudio",
    });
  }

  async function estado(req, res) {
    const cantidad = await servicioReservas.contar();

    res.json({
      servicio: "activo",
      reservas: cantidad,
      solicitudId: res.locals.solicitudId,
    });
  }

  async function listar(req, res) {
    const criterios = leerCriterios(req.query);
    const resultado = await servicioReservas.buscar(criterios);

    res.render("reservas/lista", {
      titulo: "Reservas de salas",
      reservas: resultado.datos,
      resultado,
      criterios,
    });
  }

  async function consultarApi(req, res) {
    const criterios = leerCriterios(req.query);
    const resultado = await servicioReservas.buscar(criterios);

    res.status(200).json(resultado);
  }

  function mostrarFormulario(req, res) {
    res.render("reservas/nueva", {
      titulo: "Nueva reserva",
      error: null,
      valores: {},
    });
  }

  async function mostrarDetalle(req, res) {
    const reserva = await servicioReservas.obtenerPorId(req.params.id);

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "No existe una reserva con ese identificador.",
        codigo: 404,
      });
    }

    res.render("reservas/detalle", {
      titulo: `Reserva #${reserva.id}`,
      reserva,
    });
  }

  async function crear(req, res) {
    await servicioReservas.crear(req.reservaValidada);

    res.redirect(302, "/reservas");
  }

  async function mostrarEdicion(req, res) {
    const id = req.params.id;

    if (!servicioReservas.idValido(id)) {
      return res.status(400).render("no-encontrado", {
        titulo: "Identificador inválido",
        mensaje: "El identificador de la reserva no tiene un formato válido.",
        codigo: 400,
      });
    }

    const reserva = await servicioReservas.obtenerPorId(id);

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "No existe una reserva con ese identificador.",
        codigo: 404,
      });
    }

    const valores = {
      estudiante: reserva.estudiante,
      email: reserva.email,
      sala: reserva.sala,
      fecha: reserva.fecha,
      turno: reserva.turno,
      personas: String(reserva.personas),
      estado: reserva.estado,
    };

    res.render("reservas/editar", {
      titulo: "Editar reserva",
      id,
      error: null,
      valores,
    });
  }

  async function guardarEdicion(req, res) {
    const id = req.params.id;
    const valores = req.body ?? {};

    if (!servicioReservas.idValido(id)) {
      return res.status(400).render("no-encontrado", {
        titulo: "Identificador inválido",
        mensaje: "El identificador de la reserva no tiene un formato válido.",
        codigo: 400,
      });
    }

    const reservaExistente = await servicioReservas.obtenerPorId(id);

    if (!reservaExistente) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "No existe una reserva con ese identificador.",
        codigo: 404,
      });
    }

    const camposPermitidos = [
      "estudiante",
      "email",
      "sala",
      "fecha",
      "turno",
      "personas",
      "estado",
    ];

    const camposRecibidos = Object.keys(valores);

    const camposValidos = camposRecibidos.every((campo) =>
      camposPermitidos.includes(campo),
    );

    const camposTexto = [
      "estudiante",
      "email",
      "sala",
      "fecha",
      "turno",
      "estado",
    ];

    const textosValidos = camposTexto.every(
      (campo) =>
        typeof valores[campo] === "string" && valores[campo].trim().length > 0,
    );

    const estudiante =
      typeof valores.estudiante === "string" ? valores.estudiante.trim() : "";

    const email = typeof valores.email === "string" ? valores.email.trim() : "";

    const sala = typeof valores.sala === "string" ? valores.sala.trim() : "";

    const fecha = typeof valores.fecha === "string" ? valores.fecha.trim() : "";

    const turno = typeof valores.turno === "string" ? valores.turno.trim() : "";

    const estado =
      typeof valores.estado === "string" ? valores.estado.trim() : "";

    const personasNoVacias =
      typeof valores.personas === "string" && valores.personas.trim() !== "";

    const personas = personasNoVacias ? Number(valores.personas) : NaN;

    const personasValidas =
      Number.isFinite(personas) &&
      Number.isInteger(personas) &&
      personas >= 1 &&
      personas <= 6;

    const emailValido = email.includes("@");

    const salasPermitidas = ["Sala Norte", "Sala Sur", "Sala Multimedia"];

    const turnosPermitidos = ["Mañana", "Tarde", "Noche"];

    const estadosPermitidos = ["pendiente", "confirmada"];

    const salaValida = salasPermitidas.includes(sala);
    const turnoValido = turnosPermitidos.includes(turno);
    const estadoValido = estadosPermitidos.includes(estado);

    if (
      !camposValidos ||
      !textosValidos ||
      !emailValido ||
      !personasValidas ||
      !salaValida ||
      !turnoValido ||
      !estadoValido
    ) {
      return res.status(400).render("reservas/editar", {
        titulo: "Editar reserva",
        id,
        error: "Completá todos los campos con valores válidos.",
        valores,
      });
    }

    res.locals.formularioEdicion = {
      id,
      valores,
    };

    const reemplazo = {
      estudiante,
      email,
      sala,
      fecha,
      turno,
      personas,
      estado,
    };

    const reserva = await servicioReservas.reemplazar(id, reemplazo);

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "No existe una reserva con ese identificador.",
        codigo: 404,
      });
    }

    res.redirect(303, `/reservas/${reserva.id}`);
  }

  async function mostrarCambioEstado(req, res) {
    const id = req.params.id;

    if (!servicioReservas.idValido(id)) {
      return res.status(400).render("no-encontrado", {
        titulo: "Identificador inválido",
        mensaje: "El identificador de la reserva no tiene un formato válido.",
        codigo: 400,
      });
    }

    const reserva = await servicioReservas.obtenerPorId(id);

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "No existe una reserva con ese identificador.",
        codigo: 404,
      });
    }

    res.render("reservas/estado", {
      titulo: "Cambiar estado",
      id,
      error: null,
      valores: {
        estado: reserva.estado,
      },
    });
  }

  async function guardarCambioEstado(req, res) {
    const id = req.params.id;

    if (!servicioReservas.idValido(id)) {
      return res.status(400).render("no-encontrado", {
        titulo: "Identificador inválido",
        mensaje: "El identificador de la reserva no tiene un formato válido.",
        codigo: 400,
      });
    }

    const reserva = await servicioReservas.obtenerPorId(id);

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "No existe una reserva con ese identificador.",
        codigo: 404,
      });
    }

    const datos = req.body ?? {};

    const valores = {
      estado: typeof datos.estado === "string" ? datos.estado : "",
    };

    const estadoValido =
      valores.estado === "pendiente" || valores.estado === "confirmada";

    if (Object.keys(datos).length !== 1 || !estadoValido) {
      return res.status(400).render("reservas/estado", {
        titulo: "Cambiar estado",
        id,
        error: "Enviá únicamente estado con el valor pendiente o confirmada.",
        valores,
      });
    }

    res.locals.formularioEstado = {
      id,
      valores,
    };

    const cambios = {
      estado: valores.estado,
    };

    const actualizada = await servicioReservas.actualizarParcial(id, cambios);

    if (!actualizada) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "No existe una reserva con ese identificador.",
        codigo: 404,
      });
    }

    res.redirect(303, "/reservas");
  }

  async function mostrarEliminacion(req, res) {
    const id = req.params.id;

    if (!servicioReservas.idValido(id)) {
      return res.status(400).render("no-encontrado", {
        titulo: "Identificador inválido",
        mensaje: "El identificador de la reserva no tiene un formato válido.",
        codigo: 400,
      });
    }

    const reserva = await servicioReservas.obtenerPorId(id);

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "No existe una reserva con ese identificador.",
        codigo: 404,
      });
    }

    res.render("reservas/eliminar", {
      titulo: "Confirmar eliminación",
      error: null,
      reserva,
    });
  }

  async function eliminarWeb(req, res) {
    const id = req.params.id;

    if (!servicioReservas.idValido(id)) {
      return res.status(400).render("no-encontrado", {
        titulo: "Identificador inválido",
        mensaje: "El identificador de la reserva no tiene un formato válido.",
        codigo: 400,
      });
    }

    const reserva = await servicioReservas.obtenerPorId(id);

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "No existe una reserva con ese identificador.",
        codigo: 404,
      });
    }

    const datos = req.body ?? {};

    if (Object.keys(datos).length !== 1 || datos.confirmar !== "si") {
      return res.status(400).render("reservas/eliminar", {
        titulo: "Confirmar eliminación",
        error: "La eliminación requiere confirmar desde este formulario.",
        reserva,
      });
    }

    const eliminada = await servicioReservas.eliminar(id);

    if (!eliminada) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "No existe una reserva con ese identificador.",
        codigo: 404,
      });
    }

    res.redirect(303, "/reservas");
  }

  async function listarApi(req, res) {
    const permitidos = ["sala", "orden", "pagina", "limite"];

    for (const campo of Object.keys(req.query)) {
      if (!permitidos.includes(campo)) {
        return res.status(400).json({
          error: "Parámetro no permitido.",
        });
      }
    }

    const sala = req.query.sala;

    if (sala !== undefined) {
      if (typeof sala !== "string" || sala.trim() === "") {
        return res.status(400).json({
          error:
            "El parámetro sala debe aparecer una sola vez y tener contenido.",
        });
      }
    }

    let orden = "estudiante";

    if (req.query.orden !== undefined) {
      orden = req.query.orden;

      if (
        typeof orden !== "string" ||
        (orden !== "estudiante" &&
          orden !== "personas-asc" &&
          orden !== "personas-desc")
      ) {
        return res.status(400).json({
          error: "Orden no permitido.",
        });
      }
    }

    let pagina = 1;

    if (req.query.pagina !== undefined) {
      if (typeof req.query.pagina !== "string") {
        return res.status(400).json({
          error: "El parámetro pagina debe aparecer una sola vez.",
        });
      }

      pagina = Number(req.query.pagina);

      if (!Number.isInteger(pagina) || pagina < 1 || pagina > 1000) {
        return res.status(400).json({
          error: "La página debe ser un entero entre 1 y 1000.",
        });
      }
    }

    let limite = 2;

    if (req.query.limite !== undefined) {
      if (typeof req.query.limite !== "string") {
        return res.status(400).json({
          error: "El parámetro limite debe aparecer una sola vez.",
        });
      }

      limite = Number(req.query.limite);

      if (!Number.isInteger(limite) || limite < 1 || limite > 20) {
        return res.status(400).json({
          error: "El límite debe ser un entero entre 1 y 20.",
        });
      }
    }

    const resultado = await servicioReservas.consultar(
      sala,
      orden,
      pagina,
      limite,
    );

    res.status(200).json(resultado);
  }

  async function obtenerApi(req, res) {
    const id = req.params.id;

    if (!servicioReservas.idValido(id)) {
      return res.status(400).json({
        error: "El identificador de la reserva no tiene un formato válido.",
      });
    }

    const reserva = await servicioReservas.obtenerPorId(id);

    if (!reserva) {
      return res.status(404).json({
        error: "No existe una reserva con ese identificador.",
      });
    }

    res.status(200).json(reserva);
  }

  async function crearApi(req, res) {
    const reserva = await servicioReservas.crear(req.reservaValidada);

    const location = `/api/reservas/${reserva.id}`;

    res.location(location).status(201).json(reserva);
  }

  async function reemplazarApi(req, res) {
    const id = req.params.id;

    if (!servicioReservas.idValido(id)) {
      return res.status(400).json({
        error: "El identificador de la reserva no tiene un formato válido.",
      });
    }

    const reserva = await servicioReservas.reemplazar(id, req.reservaValidada);

    if (!reserva) {
      return res.status(404).json({
        error: "No existe una reserva con ese identificador.",
      });
    }

    res.status(200).json(reserva);
  }

  async function actualizarParcialApi(req, res) {
    const id = req.params.id;

    if (!servicioReservas.idValido(id)) {
      return res.status(400).json({
        error: "El identificador de la reserva no tiene un formato válido.",
      });
    }

    const reserva = await servicioReservas.actualizarParcial(
      id,
      req.actualizacionValidada,
    );

    if (!reserva) {
      return res.status(404).json({
        error: "No existe una reserva con ese identificador.",
      });
    }

    res.status(200).json(reserva);
  }

  async function eliminarApi(req, res) {
    const id = req.params.id;

    if (!servicioReservas.idValido(id)) {
      return res.status(400).json({
        error: "El identificador de la reserva no tiene un formato válido.",
      });
    }

    const eliminada = await servicioReservas.eliminar(id);

    if (!eliminada) {
      return res.status(404).json({
        error: "No existe una reserva con ese identificador.",
      });
    }

    res.status(204).end();
  }

  function noEncontrado(req, res) {
    res.status(404).render("no-encontrado", {
      titulo: "Página no encontrada",
      mensaje: "La dirección solicitada no existe.",
      codigo: 404,
    });
  }

  return {
    inicio,
    estado,
    listar,
    consultarApi,
    mostrarFormulario,
    mostrarDetalle,
    crear,
    mostrarEdicion,
    guardarEdicion,
    mostrarCambioEstado,
    guardarCambioEstado,
    mostrarEliminacion,
    eliminarWeb,
    listarApi,
    obtenerApi,
    crearApi,
    reemplazarApi,
    actualizarParcialApi,
    eliminarApi,
    noEncontrado,
  };
}

module.exports = {
  crearControladorReservas,
};
