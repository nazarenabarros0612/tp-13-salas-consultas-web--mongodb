const mongoose = require("mongoose");
const Reserva = require("../modelos/reserva");

function representarReserva(reserva) {
  return {
    id: reserva._id.toString(),
    estudiante: reserva.estudiante,
    email: reserva.email,
    sala: reserva.sala,
    fecha: reserva.fecha,
    turno: reserva.turno,
    personas: reserva.personas,
    estado: reserva.estado,
  };
}

function crearServicioReservasMongo() {
  async function listar() {
    const reservas = await Reserva.find({}).lean();

    return reservas.map(representarReserva);
  }

  function escaparTexto(texto) {
    const especiales = "\\^$.*+?()[]{}|";
    let literal = "";

    for (const caracter of texto) {
      if (especiales.includes(caracter)) {
        literal += "\\";
      }

      literal += caracter;
    }

    return literal;
  }

  async function buscar(criterios) {
    const filtro = {};

    if (criterios.q) {
      filtro.estudiante = {
        $regex: escaparTexto(criterios.q),
        $options: "i",
      };
    }

    if (criterios.sala) {
      filtro.sala = criterios.sala;
    }

    let ordenMongo = { estudiante: 1, _id: 1 };

    if (criterios.orden === "personas-asc") {
      ordenMongo = { personas: 1, _id: 1 };
    }

    if (criterios.orden === "personas-desc") {
      ordenMongo = { personas: -1, _id: 1 };
    }

    const salto = (criterios.pagina - 1) * criterios.limite;
    const total = await Reserva.countDocuments(filtro);

    const reservas = await Reserva.find(filtro)
      .sort(ordenMongo)
      .skip(salto)
      .limit(criterios.limite)
      .select("estudiante email sala fecha turno personas estado")
      .lean();

    return {
      datos: reservas.map(representarReserva),
      pagina: criterios.pagina,
      limite: criterios.limite,
      total,
      paginas: Math.ceil(total / criterios.limite),
    };
  }

  async function consultar(sala, orden = "estudiante", pagina = 1, limite = 2) {
    const filtro = {};

    if (sala !== undefined) {
      filtro.sala = sala.trim();
    }

    let ordenMongo = { estudiante: 1, _id: 1 };

    if (orden === "personas-asc") {
      ordenMongo = { personas: 1, _id: 1 };
    }

    if (orden === "personas-desc") {
      ordenMongo = { personas: -1, _id: 1 };
    }

    const salto = (pagina - 1) * limite;
    const total = await Reserva.countDocuments(filtro);

    const reservas = await Reserva.find(filtro)
      .sort(ordenMongo)
      .skip(salto)
      .limit(limite)
      .select("estudiante email sala fecha turno personas estado")
      .lean();

    return {
      datos: reservas.map(representarReserva),
      pagina,
      limite,
      total,
      paginas: Math.ceil(total / limite),
    };
  }

  async function obtenerPorId(id) {
    if (!mongoose.isObjectIdOrHexString(id)) {
      return null;
    }

    const reserva = await Reserva.findById(id).lean();

    if (!reserva) {
      return null;
    }

    return representarReserva(reserva);
  }

  async function contar() {
    return Reserva.countDocuments();
  }

  async function crear(datos) {
    const nuevaReserva = await Reserva.create({
      estudiante: datos.estudiante,
      email: datos.email,
      sala: datos.sala,
      fecha: datos.fecha,
      turno: datos.turno,
      personas: datos.personas,
    });

    return representarReserva(nuevaReserva);
  }

  async function reemplazar(id, datos) {
    const reserva = await Reserva.findOneAndReplace({ _id: id }, datos, {
      new: true,
      runValidators: true,
    }).lean();

    if (!reserva) {
      return null;
    }

    return representarReserva(reserva);
  }

  async function actualizarParcial(id, datos) {
    const reserva = await Reserva.findByIdAndUpdate(
      id,
      { $set: datos },
      {
        new: true,
        runValidators: true,
      },
    ).lean();

    if (!reserva) {
      return null;
    }

    return representarReserva(reserva);
  }

  async function eliminar(id) {
    const resultado = await Reserva.deleteOne({ _id: id });

    return resultado.deletedCount > 0;
  }

  function idValido(id) {
    return mongoose.isObjectIdOrHexString(id);
  }

  return {
    listar,
    buscar,
    consultar,
    obtenerPorId,
    contar,
    crear,
    reemplazar,
    actualizarParcial,
    eliminar,
    idValido,
  };
}

module.exports = {
  crearServicioReservasMongo,
};
