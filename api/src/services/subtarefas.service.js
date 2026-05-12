const { serializeDoc } = require("../utils/firestore");
const {
  assertAllowedKeys,
  exigirTextoNaoVazio,
  inteiroPositivo,
  inteiroPositivoSeInformado,
} = require("../utils/schema");
const { tarefasCollection } = require("./tarefas.service");

const CAMPOS_SUBTAREFA = ["titulo", "status", "ordem_execucao"];

function subtarefasCollection(uid, idTarefa) {
  return tarefasCollection(uid).doc(idTarefa).collection("subtarefas");
}

async function garantirTarefaExiste(uid, idTarefa) {
  const tarefa = await tarefasCollection(uid).doc(idTarefa).get();
  return tarefa.exists;
}

async function listarSubtarefas(uid, idTarefa) {
  if (!(await garantirTarefaExiste(uid, idTarefa))) {
    return null;
  }

  const snapshot = await subtarefasCollection(uid, idTarefa)
    .orderBy("ordem_execucao", "asc")
    .get();

  return snapshot.docs.map(serializeDoc);
}

async function criarSubtarefa(uid, idTarefa, payload) {
  assertAllowedKeys(payload, CAMPOS_SUBTAREFA, "criar subtarefa");

  if (!(await garantirTarefaExiste(uid, idTarefa))) {
    return null;
  }

  const titulo = exigirTextoNaoVazio(payload.titulo, "titulo");

  const docRef = subtarefasCollection(uid, idTarefa).doc();
  const subtarefa = {
    id_subtarefa: docRef.id,
    id_tarefa: idTarefa,
    titulo,
    status: Boolean(payload.status),
    ordem_execucao: inteiroPositivo(payload.ordem_execucao, "ordem_execucao", 1),
  };

  await docRef.set(subtarefa);
  const createdDoc = await docRef.get();
  return serializeDoc(createdDoc);
}

async function atualizarSubtarefa(uid, idTarefa, idSubtarefa, payload) {
  assertAllowedKeys(payload, CAMPOS_SUBTAREFA, "atualizar subtarefa");

  const docRef = subtarefasCollection(uid, idTarefa).doc(idSubtarefa);
  const doc = await docRef.get();

  if (!doc.exists) {
    return null;
  }

  const updateData = {};

  if (payload.titulo !== undefined) {
    updateData.titulo = exigirTextoNaoVazio(payload.titulo, "titulo");
  }

  if (payload.status !== undefined) {
    updateData.status = Boolean(payload.status);
  }

  if (payload.ordem_execucao !== undefined) {
    updateData.ordem_execucao = inteiroPositivoSeInformado(
      payload.ordem_execucao,
      "ordem_execucao",
    );
  }

  await docRef.update(updateData);
  const updatedDoc = await docRef.get();
  return serializeDoc(updatedDoc);
}

module.exports = {
  atualizarSubtarefa,
  criarSubtarefa,
  listarSubtarefas,
};
