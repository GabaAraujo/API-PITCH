const { db } = require("../firebase");
const { serializeDoc, userRef } = require("../utils/firestore");
const { assertAllowedKeys, minutosPomodoro, normalizarBooleano } = require("../utils/schema");

const defaultConfiguracoes = {
  notificacoes_alertas: true,
  reproduzir_sons: true,
  iniciar_automaticamente: false,
  pomodoro_trabalho_min: 25,
  pomodoro_intervalo_min: 5,
};

function configuracoesDoc(uid) {
  return userRef(db, uid).collection("configuracoes").doc("app");
}

async function buscarConfiguracoes(uid) {
  const docRef = configuracoesDoc(uid);
  const doc = await docRef.get();

  if (doc.exists) {
    return serializeDoc(doc);
  }

  const configuracoes = {
    id_usuario: uid,
    ...defaultConfiguracoes,
  };

  await docRef.set(configuracoes);
  const createdDoc = await docRef.get();
  return serializeDoc(createdDoc);
}

async function atualizarConfiguracoes(uid, payload) {
  const allowedFields = [
    "notificacoes_alertas",
    "reproduzir_sons",
    "iniciar_automaticamente",
    "pomodoro_trabalho_min",
    "pomodoro_intervalo_min",
  ];

  assertAllowedKeys(payload, allowedFields, "atualizar configuracoes");

  const booleanFields = new Set([
    "notificacoes_alertas",
    "reproduzir_sons",
    "iniciar_automaticamente",
  ]);

  const updateData = allowedFields.reduce((acc, field) => {
    if (payload[field] === undefined) {
      return acc;
    }
    if (booleanFields.has(field)) {
      acc[field] = normalizarBooleano(payload[field]);
    } else {
      acc[field] = minutosPomodoro(payload[field], field);
    }
    return acc;
  }, {});

  await configuracoesDoc(uid).set(
    {
      id_usuario: uid,
      ...updateData,
    },
    { merge: true },
  );

  return buscarConfiguracoes(uid);
}

module.exports = {
  atualizarConfiguracoes,
  buscarConfiguracoes,
};
