/**
 * Garante que o JSON só contenha chaves previstas no modelo do Firestore.
 */
function assertAllowedKeys(payload, allowedKeys, contexto) {
  if (payload == null || typeof payload !== "object" || Array.isArray(payload)) {
    const err = new Error(`${contexto}: o corpo deve ser um objeto JSON`);
    err.statusCode = 400;
    throw err;
  }
  const permitido = new Set(allowedKeys);
  const desconhecidos = Object.keys(payload).filter((k) => !permitido.has(k));
  if (desconhecidos.length) {
    const err = new Error(
      `${contexto}: campos não permitidos pelo modelo — ${desconhecidos.join(", ")}`,
    );
    err.statusCode = 400;
    throw err;
  }
}

function trimOuVazio(value) {
  if (value === undefined || value === null) {
    return "";
  }
  if (typeof value !== "string") {
    return String(value).trim();
  }
  return value.trim();
}

function exigirTextoNaoVazio(value, nomeCampo) {
  const t = trimOuVazio(value);
  if (!t) {
    const err = new Error(`${nomeCampo} é obrigatório e não pode ser vazio`);
    err.statusCode = 400;
    throw err;
  }
  return t;
}

function inteiroPositivo(value, nomeCampo, padrao) {
  if (value === undefined || value === null || value === "") {
    return padrao;
  }
  const n = Number.parseInt(String(value), 10);
  if (!Number.isFinite(n) || n < 1) {
    const err = new Error(`${nomeCampo} deve ser um inteiro >= 1`);
    err.statusCode = 400;
    throw err;
  }
  return n;
}

/** Para PATCH: valor tem de estar presente e ser inteiro >= 1 */
function inteiroPositivoSeInformado(value, nomeCampo) {
  const n = Number.parseInt(String(value), 10);
  if (!Number.isFinite(n) || n < 1) {
    const err = new Error(`${nomeCampo} deve ser um inteiro >= 1`);
    err.statusCode = 400;
    throw err;
  }
  return n;
}

function normalizarBooleano(value) {
  if (value === true || value === false) {
    return value;
  }
  if (value === "true" || value === 1 || value === "1") {
    return true;
  }
  if (value === "false" || value === 0 || value === "0") {
    return false;
  }
  return Boolean(value);
}

function minutosPomodoro(value, nomeCampo) {
  const n = Number.parseInt(String(value), 10);
  if (!Number.isFinite(n) || n < 1 || n > 999) {
    const err = new Error(`${nomeCampo} deve ser um inteiro entre 1 e 999`);
    err.statusCode = 400;
    throw err;
  }
  return n;
}

module.exports = {
  assertAllowedKeys,
  exigirTextoNaoVazio,
  inteiroPositivo,
  inteiroPositivoSeInformado,
  minutosPomodoro,
  normalizarBooleano,
  trimOuVazio,
};
