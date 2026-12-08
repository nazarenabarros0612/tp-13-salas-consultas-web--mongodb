function leerCriterios(query) {
  const permitidos = ["q", "sala", "orden", "pagina", "limite"];

  for (const campo of Object.keys(query)) {
    if (!permitidos.includes(campo)) {
      const error = new Error("Parámetro no permitido.");
      error.codigo = "ENTRADA_INVALIDA";
      throw error;
    }

    if (typeof query[campo] !== "string") {
      const error = new Error("Enviá un solo texto por parámetro.");
      error.codigo = "ENTRADA_INVALIDA";
      throw error;
    }
  }

  const q = (query.q ?? "").trim();
  const sala = (query.sala ?? "").trim();
  const orden = query.orden ?? "estudiante";
  const pagina = query.pagina ?? "1";
  const limite = query.limite ?? "2";

  if (q.length > 60) {
    const error = new Error("La búsqueda no puede superar los 60 caracteres.");
    error.codigo = "ENTRADA_INVALIDA";
    throw error;
  }

  if (sala.length > 80) {
    const error = new Error("La sala no puede superar los 80 caracteres.");
    error.codigo = "ENTRADA_INVALIDA";
    throw error;
  }

  const ordenesPermitidos = ["estudiante", "personas-asc", "personas-desc"];

  if (!ordenesPermitidos.includes(orden)) {
    const error = new Error("El orden seleccionado no es válido.");
    error.codigo = "ENTRADA_INVALIDA";
    throw error;
  }

  if (!/^\d+$/.test(pagina)) {
    const error = new Error("La página debe ser un número entero.");
    error.codigo = "ENTRADA_INVALIDA";
    throw error;
  }

  if (!/^\d+$/.test(limite)) {
    const error = new Error("El límite debe ser un número entero.");
    error.codigo = "ENTRADA_INVALIDA";
    throw error;
  }

  const paginaNumero = Number(pagina);
  const limiteNumero = Number(limite);

  if (paginaNumero < 1 || paginaNumero > 1000) {
    const error = new Error("La página debe estar entre 1 y 1000.");
    error.codigo = "ENTRADA_INVALIDA";
    throw error;
  }

  if (limiteNumero < 1 || limiteNumero > 20) {
    const error = new Error("El límite debe estar entre 1 y 20.");
    error.codigo = "ENTRADA_INVALIDA";
    throw error;
  }

  return {
    q,
    sala,
    orden,
    pagina: paginaNumero,
    limite: limiteNumero,
  };
}

module.exports = {
  leerCriterios,
};
