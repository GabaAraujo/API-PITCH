const express = require("express");
const {
  atualizarSubtarefa,
  criarSubtarefa,
  listarSubtarefas,
} = require("../services/subtarefas.service");

const router = express.Router({ mergeParams: true });

router.get("/", async (req, res) => {
  try {
    const subtarefas = await listarSubtarefas(req.user.uid, req.params.idTarefa);

    if (!subtarefas) {
      return res.status(404).json({ erro: "Tarefa não encontrada" });
    }

    return res.json(subtarefas);
  } catch (error) {
    return res.status(500).json({ erro: "Erro ao buscar subtarefas" });
  }
});

router.post("/", async (req, res) => {
  try {
    const subtarefa = await criarSubtarefa(req.user.uid, req.params.idTarefa, req.body);

    if (!subtarefa) {
      return res.status(404).json({ erro: "Tarefa não encontrada" });
    }

    return res.status(201).json(subtarefa);
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      erro: error.statusCode ? error.message : "Erro ao criar subtarefa",
    });
  }
});

router.patch("/:idSubtarefa", async (req, res) => {
  try {
    const subtarefa = await atualizarSubtarefa(
      req.user.uid,
      req.params.idTarefa,
      req.params.idSubtarefa,
      req.body,
    );

    if (!subtarefa) {
      return res.status(404).json({ erro: "Subtarefa não encontrada" });
    }

    return res.json(subtarefa);
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      erro: error.statusCode ? error.message : "Erro ao atualizar subtarefa",
    });
  }
});

module.exports = router;
