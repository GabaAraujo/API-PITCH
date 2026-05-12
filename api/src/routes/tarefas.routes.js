const express = require("express");
const {
  apagarTarefa,
  atualizarTarefa,
  buscarTarefa,
  criarTarefa,
  listarTarefas,
} = require("../services/tarefas.service");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const tarefas = await listarTarefas(req.user.uid);
    return res.json(tarefas);
  } catch (error) {
    return res.status(500).json({ erro: "Erro ao buscar tarefas" });
  }
});

router.post("/", async (req, res) => {
  try {
    const tarefa = await criarTarefa(req.user.uid, req.body);
    return res.status(201).json(tarefa);
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      erro: error.statusCode ? error.message : "Erro ao criar tarefa",
    });
  }
});

router.get("/:idTarefa", async (req, res) => {
  try {
    const tarefa = await buscarTarefa(req.user.uid, req.params.idTarefa);

    if (!tarefa) {
      return res.status(404).json({ erro: "Tarefa não encontrada" });
    }

    return res.json(tarefa);
  } catch (error) {
    return res.status(500).json({ erro: "Erro ao buscar tarefa" });
  }
});

router.patch("/:idTarefa", async (req, res) => {
  try {
    const tarefa = await atualizarTarefa(req.user.uid, req.params.idTarefa, req.body);

    if (!tarefa) {
      return res.status(404).json({ erro: "Tarefa não encontrada" });
    }

    return res.json(tarefa);
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      erro: error.statusCode ? error.message : "Erro ao atualizar tarefa",
    });
  }
});

router.delete("/:idTarefa", async (req, res) => {
  try {
    const apagou = await apagarTarefa(req.user.uid, req.params.idTarefa);

    if (!apagou) {
      return res.status(404).json({ erro: "Tarefa não encontrada" });
    }

    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({ erro: "Erro ao apagar tarefa" });
  }
});

module.exports = router;
