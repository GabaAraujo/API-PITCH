const { admin, db } = require("../firebase");
const { userRef } = require("../utils/firestore");
const { assertAllowedKeys, exigirTextoNaoVazio, trimOuVazio } = require("../utils/schema");

const CAMPOS_REGISTRO = ["email", "password", "nome_usuario"];

function normalizarEmail(value) {
  const email = trimOuVazio(value).toLowerCase();
  if (!email) {
    const err = new Error("email é obrigatório");
    err.statusCode = 400;
    throw err;
  }
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!ok) {
    const err = new Error("email em formato inválido");
    err.statusCode = 400;
    throw err;
  }
  return email;
}

function validarSenha(value) {
  if (typeof value !== "string" || value.length < 6) {
    const err = new Error("password deve ter pelo menos 6 caracteres (regra do Firebase)");
    err.statusCode = 400;
    throw err;
  }
  return value;
}

function mapAuthError(error) {
  const code = error && error.code;
  const err = new Error(error.message || "Falha ao criar usuário");
  err.statusCode = 400;
  if (code === "auth/email-already-exists") {
    err.message = "Já existe uma conta com este e-mail";
    err.statusCode = 409;
  } else if (code === "auth/invalid-email") {
    err.message = "E-mail inválido";
    err.statusCode = 400;
  } else if (code === "auth/weak-password") {
    err.message = "Senha fraca demais para o Firebase";
    err.statusCode = 400;
  } else if (code === "auth/invalid-password") {
    err.message = "Senha inválida";
    err.statusCode = 400;
  }
  return err;
}

async function registrarUsuario(payload) {
  assertAllowedKeys(payload, CAMPOS_REGISTRO, "registro de usuário");

  const email = normalizarEmail(payload.email);
  const password = validarSenha(payload.password);
  const nome_usuario = exigirTextoNaoVazio(payload.nome_usuario, "nome_usuario");

  let userRecord;
  try {
    userRecord = await admin.auth().createUser({
      email,
      password,
      displayName: nome_usuario,
    });
  } catch (error) {
    throw mapAuthError(error);
  }

  const perfil = {
    uid: userRecord.uid,
    email,
    nome_usuario,
    data_criacao: admin.firestore.FieldValue.serverTimestamp(),
  };

  try {
    await userRef(db, userRecord.uid).set(perfil);
  } catch (firestoreError) {
    try {
      await admin.auth().deleteUser(userRecord.uid);
    } catch (_) {
      /* evita usuário Auth órfão se possível */
    }
    const err = new Error("Não foi possível salvar o perfil no Firestore");
    err.statusCode = 500;
    throw err;
  }

  return {
    uid: userRecord.uid,
    email,
    nome_usuario,
  };
}

module.exports = {
  registrarUsuario,
};
