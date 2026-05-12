# API Sistema PICH

API Node.js + Express para acessar os dados do sistema PICH no Firestore.

## Configuração

1. Copie `.env.example` para `.env`.
2. Baixe a chave privada do Firebase em `Configurações do projeto > Contas de serviço`.
3. Salve o arquivo como `serviceAccountKey.json` dentro da pasta `api`.
4. Rode a API:

```bash
npm run dev
```

Para teste local sem token Firebase, use no `.env`:

```text
USE_TEST_USER=true
TEST_USER_UID=user_001
```

## Rotas

Todas as rotas abaixo são protegidas. Na versão real, envie:

```text
Authorization: Bearer TOKEN_DO_FIREBASE
```

- `GET /configuracoes`
- `PATCH /configuracoes`
- `GET /tarefas`
- `POST /tarefas`
- `GET /tarefas/:idTarefa`
- `PATCH /tarefas/:idTarefa`
- `DELETE /tarefas/:idTarefa`
- `GET /tarefas/:idTarefa/subtarefas`
- `POST /tarefas/:idTarefa/subtarefas`
- `PATCH /tarefas/:idTarefa/subtarefas/:idSubtarefa`
- `GET /notas`
- `POST /notas`
- `PATCH /notas/:idNota`
- `DELETE /notas/:idNota`
- `POST /ia/gerar-tarefas`

## Integração Futura Com Gemini

A rota `POST /ia/gerar-tarefas` está criada como ponto de entrada futuro. O próximo passo é criar um service que receba um texto do usuário, chame o Gemini, valide o JSON retornado e grave tarefas/subtarefas em:

```text
usuarios/{uid}/tarefas/{id_tarefa}
usuarios/{uid}/tarefas/{id_tarefa}/subtarefas/{id_subtarefa}
```
