const express = require("express");
const { registrarUsuario } = require("../services/usuarios.service");

const router = express.Router();

/**
 * Público: cria conta no Firebase Auth + documento em usuarios/{uid}.
 * Em produção, avalie desativar ou proteger (captcha, convite, etc.).
 */
router.post("/registro", async (req, res) => {
  try {
    const usuario = await registrarUsuario(req.body);
    return res.status(201).json(usuario);
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      erro: error.statusCode ? error.message : "Erro ao registrar usuário",
    });
  }
});

module.exports = router;
