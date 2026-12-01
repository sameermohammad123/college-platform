import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Authentication required" });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.kind === "portal") return res.status(401).json({ message: "Portal sessions cannot access admin endpoints" });
    const admin = await Admin.findById(payload.sub).select("-passwordHash");
    if (!admin || !admin.active) return res.status(401).json({ message: "Account unavailable" });
    req.admin = admin;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    next();
  };
}
