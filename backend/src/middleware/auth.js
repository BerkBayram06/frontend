// JWT doğrulama ara yazılımı (middleware): Authorization Bearer token'ını doğrular ve kullanıcı kimliğini req.user'a ekler.
import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (typeof authHeader !== "string" || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ error: { message: "Authentication required" } });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res
      .status(401)
      .json({ error: { message: "Authentication required" } });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload || typeof payload.sub !== "string") {
      return res
        .status(401)
        .json({ error: { message: "Invalid or expired token" } });
    }
    req.user = { id: payload.sub };
    next();
  } catch {
    return res
      .status(401)
      .json({ error: { message: "Invalid or expired token" } });
  }
}
