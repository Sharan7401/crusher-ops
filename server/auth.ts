import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { getDb, saveDb, nextId } from './store.js';

const JWT_SECRET = process.env.JWT_SECRET || 'crusher-ops-production-secret-2026';

export interface JwtPayload {
  userId: string;
  email: string;
  name: string;
  role: string;
  category: 'Admin' | 'Manager' | 'Employee';
}

export interface AuthedRequest extends Request {
  user?: JwtPayload;
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function registerAuthRoutes(app: import('express').Express): void {
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password, selectedRole } = req.body as {
      email?: string;
      password?: string;
      selectedRole?: 'Admin' | 'Manager';
    };

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const db = getDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const valid = bcrypt.compareSync(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const effectiveCategory = selectedRole === 'Manager' ? 'Manager' : user.category;
    const effectiveRole = selectedRole === 'Manager' ? 'Plant Manager' : user.role;

    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: effectiveRole,
      category: effectiveCategory,
    };

    const token = signToken(payload);
    res.json({ token, user: payload });
  });

  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { name, email, password, category } = req.body as {
      name?: string;
      email?: string;
      password?: string;
      category?: 'Admin' | 'Manager' | 'Employee';
    };

    if (!name || !email || !password) {
      res.status(400).json({ error: 'Name, email, and password are required' });
      return;
    }

    const db = getDb();
    if (db.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      res.status(409).json({ error: 'An account with this email already exists' });
      return;
    }

    const cat: 'Admin' | 'Manager' | 'Employee' = category || 'Manager';
    const roleMap = { Admin: 'Admin', Manager: 'Plant Manager', Employee: 'Operator' };

    const newUser = {
      id: nextId('u'),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: bcrypt.hashSync(password, 10),
      role: roleMap[cat],
      category: cat,
      active: true,
    };

    db.users.push(newUser);
    saveDb(db);

    const payload: JwtPayload = {
      userId: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
      category: newUser.category,
    };

    const token = signToken(payload);
    res.status(201).json({ token, user: payload });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
    res.json({ user: req.user });
  });

  app.post('/api/auth/switch-role', requireAuth, (req: AuthedRequest, res: Response) => {
    const { role } = req.body as { role?: 'Admin' | 'Manager' };
    if (!req.user || (role !== 'Admin' && role !== 'Manager')) {
      res.status(400).json({ error: 'Invalid role' });
      return;
    }

    const payload: JwtPayload = {
      ...req.user,
      category: role,
      role: role === 'Admin' ? 'Super Admin' : 'Plant Manager',
    };
    const token = signToken(payload);
    res.json({ token, user: payload });
  });
}
