const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

if (String(process.env.USE_TEST_USER || "").trim().toLowerCase() === "true") {
  console.log(
    "USE_TEST_USER ativo: rotas protegidas sem Bearer (apenas desenvolvimento)."
  );
}

const cors = require("cors");
const express = require("express");
const authMiddleware = require("./middlewares/auth.middleware");
const configuracoesRoutes = require("./routes/configuracoes.routes");
const iaRoutes = require("./routes/ia.routes");
const notasRoutes = require("./routes/notas.routes");
const subtarefasRoutes = require("./routes/subtarefas.routes");
const tarefasRoutes = require("./routes/tarefas.routes");
const usuariosRoutes = require("./routes/usuarios.routes");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  return res.json({
    mensagem: "API do sistema PICH funcionando",
    autenticacao: "Envie Authorization: Bearer TOKEN nas rotas protegidas",
    registro: "POST /usuarios/registro (público) — email, password, nome_usuario",
  });
});

app.use("/usuarios", usuariosRoutes);

app.use("/configuracoes", authMiddleware, configuracoesRoutes);
app.use("/tarefas/:idTarefa/subtarefas", authMiddleware, subtarefasRoutes);
app.use("/tarefas", authMiddleware, tarefasRoutes);
app.use("/notas", authMiddleware, notasRoutes);
app.use("/ia", authMiddleware, iaRoutes);

app.use((req, res) => {
  return res.status(404).json({ erro: "Rota não encontrada" });
});

app.listen(PORT, () => {
  console.log(`API rodando na porta ${PORT}`);
});

module.exports = app;
