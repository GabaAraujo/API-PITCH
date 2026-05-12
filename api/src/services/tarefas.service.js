const { admin, db } = require("../firebase");
const { serializeDoc, toDateOrNull, userRef } = require("../utils/firestore");
const {
  assertAllowedKeys,
  exigirTextoNaoVazio,
  trimOuVazio,
} = require("../utils/schema");

const allowedStatus = new Set(["pendente", "em_andamento", "concluida"]);

const CAMPOS_TAREFA = ["titulo", "descricao", "status", "data_vencimento", "gerada_por_ia"];

function tarefasCollection(uid) {
  return userRef(db, uid).collection("tarefas");
}

async function listarTarefas(uid) {
  const snapshot = await tarefasCollection(uid).orderBy("data_criacao", "desc").get();
  return snapshot.docs.map(serializeDoc);
}

async function buscarTarefa(uid, idTarefa) {
  const doc = await tarefasCollection(uid).doc(idTarefa).get();

  if (!doc.exists) {
    return null;
  }

  return serializeDoc(doc);
}

async function criarTarefa(uid, payload) {
  assertAllowedKeys(payload, CAMPOS_TAREFA, "criar tarefa");
  const titulo = exigirTextoNaoVazio(payload.titulo, "titulo");

  const docRef = tarefasCollection(uid).doc();
  const tarefa = {
    id_tarefa: docRef.id,
    id_usuario: uid,
    titulo,
    descricao: trimOuVazio(payload.descricao),
    status: payload.status && allowedStatus.has(payload.status) ? payload.status : "pendente",
    data_vencimento: toDateOrNull(payload.data_vencimento),
    gerada_por_ia: Boolean(payload.gerada_por_ia),
    data_criacao: admin.firestore.FieldValue.serverTimestamp(),
    data_atualizacao: admin.firestore.FieldValue.serverTimestamp(),
  };

  await docRef.set(tarefa);
  const createdDoc = await docRef.get();
  return serializeDoc(createdDoc);
}

async function atualizarTarefa(uid, idTarefa, payload) {
  assertAllowedKeys(payload, CAMPOS_TAREFA, "atualizar tarefa");

  const docRef = tarefasCollection(uid).doc(idTarefa);
  const doc = await docRef.get();

  if (!doc.exists) {
    return null;
  }

  const updateData = {};

  if (payload.titulo !== undefined) {
    updateData.titulo = exigirTextoNaoVazio(payload.titulo, "titulo");
  }

  if (payload.descricao !== undefined) {
    updateData.descricao = trimOuVazio(payload.descricao);
  }

  if (payload.status !== undefined) {
    if (!allowedStatus.has(payload.status)) {
      const error = new Error("Status inválido");
      error.statusCode = 400;
      throw error;
    }
    updateData.status = payload.status;
  }

  if (payload.data_vencimento !== undefined) {
    updateData.data_vencimento = toDateOrNull(payload.data_vencimento);
  }

  if (payload.gerada_por_ia !== undefined) {
    updateData.gerada_por_ia = Boolean(payload.gerada_por_ia);
  }

  updateData.data_atualizacao = admin.firestore.FieldValue.serverTimestamp();

  await docRef.update(updateData);
  const updatedDoc = await docRef.get();
  return serializeDoc(updatedDoc);
}

async function apagarTarefa(uid, idTarefa) {
  const docRef = tarefasCollection(uid).doc(idTarefa);
  const doc = await docRef.get();

  if (!doc.exists) {
    return false;
  }

  await docRef.delete();
  return true;
}

module.exports = {
  apagarTarefa,
  atualizarTarefa,
  buscarTarefa,
  criarTarefa,
  listarTarefas,
  tarefasCollection,
};
