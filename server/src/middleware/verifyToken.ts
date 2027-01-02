import type { Request, Response, NextFunction } from 'express'
import { sessionService } from '../services/auth/session.service.js'

const verifyToken = async (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Non authentifié' });
  }

  const userId = await sessionService.authenticate(token)
  if (userId === null) {
    return res.status(401).json({ error: 'Veuillez vous reconnecter' });
  }

  res.locals.userId = userId;
  next();
}

export default verifyToken