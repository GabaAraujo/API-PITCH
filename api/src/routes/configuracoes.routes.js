const express = require("express");
const {
  atualizarConfiguracoes,
  buscarConfiguracoes,
} = require("../services/configuracoes.service");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const configuracoes = await buscarConfiguracoes(req.user.uid);
    return res.json(configuracoes);
  } catch (error) {
    return res.status(500).json({ erro: "Erro ao buscar configurações" });
  }
});

router.patch("/", async (req, res) => {
  try {
    const configuracoes = await atualizarConfiguracoes(req.user.uid, req.body);
    return res.json(configuracoes);
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      erro: error.statusCode ? error.message : "Erro ao atualizar configurações",
    });
  }
});

module.exports = router;
