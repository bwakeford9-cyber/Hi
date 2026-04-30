import jwt from "jsonwebtoken";

const SECRET = () => process.env.JWT_SECRET || "dev-secret-change-me";

export function signToken(payload) {
  return jwt.sign(payload, SECRET(), { expiresIn: "7d" });
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Missing token" });
  try {
    req.user = jwt.verify(token, SECRET());
    next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}

/**
 * Authorise: only the resource owner (or the user themselves) may proceed.
 * `getOwnerId` receives `req` and returns the owning userId, or null for "not found".
 */
export function requireOwner(getOwnerId) {
  return async (req, res, next) => {
    try {
      const ownerId = await getOwnerId(req);
      if (ownerId === null) return res.status(404).json({ error: "Not found" });
      if (ownerId !== req.user.sub) return res.status(403).json({ error: "Forbidden" });
      next();
    } catch (err) {
      next(err);
    }
  };
}
