import { Request, Response, NextFunction } from 'express';
import { getDatabase } from '../config/database'; 
import { DatabaseUser } from '../types';

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const teamId = authHeader.substring(7);
    
    if (!teamId) {
      return res.status(401).json({ error: 'Invalid token format' });
    }

    const db = await getDatabase();
    const user = await db.get<DatabaseUser>(
      'SELECT * FROM users WHERE team_id = ?',
      [teamId]
    );

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({ error: 'Authentication failed' });
  }
}
