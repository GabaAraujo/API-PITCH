const { admin } = require("../firebase");

async function authMiddleware(req, res, next) {
  const useTestUser =
    String(process.env.USE_TEST_USER || "").trim().toLowerCase() === "true";

  if (useTestUser) {
    const uid = String(process.env.TEST_USER_UID || "user_001").trim();
    req.user = {
      uid: uid || "user_001",
    };
    return next();
  }

  const authorization = req.headers.authorization || "";
  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({
      erro: "Token de autenticação não enviado",
    });
  }

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
    };
    return next();
  } catch (error) {
    return res.status(401).json({
      erro: "Token de autenticação inválido",
    });
  }
}

module.exports = authMiddleware;
