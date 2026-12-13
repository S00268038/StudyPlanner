import type { Request, Response, NextFunction } from "express";
import { verifyToken, type TokenPayload } from "../services/auth.js";

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

export const authenticateJWT = (req: Request, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ message: "Missing token" }); return;
  }

  try {
    req.user = verifyToken(header.slice(7)); // slice(7) removes the word "Bearer "
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};