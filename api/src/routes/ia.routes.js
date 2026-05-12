const express = require("express");

const router = express.Router();

router.post("/gerar-tarefas", (req, res) => {
  return res.status(501).json({
    mensagem: "Integração com Gemini ainda não implementada",
    proximo_passo:
      "Criar service para chamar Gemini, validar o retorno e salvar tarefas/subtarefas no Firestore.",
  });
});

module.exports = router;
