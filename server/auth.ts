import { Request, Response, NextFunction } from "express";

export interface AuthRequest extends Request {
  userId?: string;
  session?: {
    challenge?: string;
    userId?: string;
  };
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const userId = req.cookies?.userId;
  
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  
  req.userId = userId;
  next();
}

export function validateUserAccess(req: AuthRequest, res: Response, next: NextFunction) {
  const requestedUserId = req.params.userId;
  
  if (req.userId !== requestedUserId) {
    return res.status(403).json({ error: "Forbidden: Cannot access other users' data" });
  }
  
  next();
}
