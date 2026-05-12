const express = require("express");
const {
  apagarNota,
  atualizarNota,
  criarNota,
  listarNotas,
} = require("../services/notas.service");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const notas = await listarNotas(req.user.uid);
    return res.json(notas);
  } catch (error) {
    return res.status(500).json({ erro: "Erro ao buscar notas" });
  }
});

router.post("/", async (req, res) => {
  try {
    const nota = await criarNota(req.user.uid, req.body);
    return res.status(201).json(nota);
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      erro: error.statusCode ? error.message : "Erro ao criar nota",
    });
  }
});

router.patch("/:idNota", async (req, res) => {
  try {
    const nota = await atualizarNota(req.user.uid, req.params.idNota, req.body);

    if (!nota) {
      return res.status(404).json({ erro: "Nota não encontrada" });
    }

    return res.json(nota);
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      erro: error.statusCode ? error.message : "Erro ao atualizar nota",
    });
  }
});

router.delete("/:idNota", async (req, res) => {
  try {
    const apagou = await apagarNota(req.user.uid, req.params.idNota);

    if (!apagou) {
      return res.status(404).json({ erro: "Nota não encontrada" });
    }

    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({ erro: "Erro ao apagar nota" });
  }
});

module.exports = router;
