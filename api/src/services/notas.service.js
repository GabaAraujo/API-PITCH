const { admin, db } = require("../firebase");
const { serializeDoc, userRef } = require("../utils/firestore");
const {
  assertAllowedKeys,
  exigirTextoNaoVazio,
  trimOuVazio,
} = require("../utils/schema");
const { tarefasCollection } = require("./tarefas.service");

const CAMPOS_NOTA = ["titulo", "conteudo", "id_tarefa"];

function notasCollection(uid) {
  return userRef(db, uid).collection("notas");
}

async function normalizarIdTarefa(uid, raw) {
  if (raw === undefined || raw === null || raw === "") {
    return null;
  }
  if (typeof raw !== "string") {
    const err = new Error("id_tarefa deve ser texto ou omitido");
    err.statusCode = 400;
    throw err;
  }
  const id = raw.trim();
  if (!id) {
    return null;
  }
  const doc = await tarefasCollection(uid).doc(id).get();
  if (!doc.exists) {
    const err = new Error("id_tarefa não corresponde a nenhuma tarefa deste usuário");
    err.statusCode = 400;
    throw err;
  }
  return id;
}

async function listarNotas(uid) {
  const snapshot = await notasCollection(uid).orderBy("data_atualizacao", "desc").get();
  return snapshot.docs.map(serializeDoc);
}

async function criarNota(uid, payload) {
  assertAllowedKeys(payload, CAMPOS_NOTA, "criar nota");

  const titulo = exigirTextoNaoVazio(payload.titulo, "titulo");
  const conteudo = exigirTextoNaoVazio(payload.conteudo, "conteudo");
  const idTarefa = await normalizarIdTarefa(uid, payload.id_tarefa);

  const docRef = notasCollection(uid).doc();
  const nota = {
    id_nota: docRef.id,
    id_usuario: uid,
    id_tarefa: idTarefa,
    titulo,
    conteudo,
    data_atualizacao: admin.firestore.FieldValue.serverTimestamp(),
  };

  await docRef.set(nota);
  const createdDoc = await docRef.get();
  return serializeDoc(createdDoc);
}

async function atualizarNota(uid, idNota, payload) {
  assertAllowedKeys(payload, CAMPOS_NOTA, "atualizar nota");

  const docRef = notasCollection(uid).doc(idNota);
  const doc = await docRef.get();

  if (!doc.exists) {
    return null;
  }

  const updateData = {};

  if (payload.titulo !== undefined) {
    updateData.titulo = exigirTextoNaoVazio(payload.titulo, "titulo");
  }

  if (payload.conteudo !== undefined) {
    updateData.conteudo = exigirTextoNaoVazio(payload.conteudo, "conteudo");
  }

  if (payload.id_tarefa !== undefined) {
    updateData.id_tarefa = await normalizarIdTarefa(uid, payload.id_tarefa);
  }

  updateData.data_atualizacao = admin.firestore.FieldValue.serverTimestamp();

  await docRef.update(updateData);
  const updatedDoc = await docRef.get();
  return serializeDoc(updatedDoc);
}

async function apagarNota(uid, idNota) {
  const docRef = notasCollection(uid).doc(idNota);
  const doc = await docRef.get();

  if (!doc.exists) {
    return false;
  }

  await docRef.delete();
  return true;
}

module.exports = {
  apagarNota,
  atualizarNota,
  criarNota,
  listarNotas,
};
