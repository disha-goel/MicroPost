import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { ensureUser, ensureUserViaIdentity } from '../lib/ensureUser';

const router = Router();

const createUserSchema = z.object({
  username: z.string().min(3).max(30),
});

router.post('/', async (req, res, next) => {
  try {
    const input = createUserSchema.parse(req.body);
    const user = await prisma.user.create({ data: { username: input.username } });
    res.status(201).json(user);
  } catch (err) {
    next(err);
  }
});

router.get('/', async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(users);
  } catch (err) {
    next(err);
  }
});

// Get the currently authenticated user (and auto-create if missing)
router.get('/me', async (req, res, next) => {
  try {
    const sub = req.auth?.sub;
    if (!sub) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    // Auto-provision user if not exists
      // Auto-provision user if not exists, using provider+subject
      const user = await ensureUserViaIdentity({
        provider: req.auth?.provider || process.env.NEON_ISSUER || 'neon',
        subject: sub,
        email: req.auth?.email,
      });
    return res.json(user);
  } catch (err) {
    next(err);
  }
});

const updateUserSchema = z.object({
  username: z.string().min(3).max(30),
});

router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const input = updateUserSchema.parse(req.body);
    const user = await prisma.user.update({
      where: { id },
      data: { username: input.username },
    });
    res.json(user);
  } catch (err) {
    next(err);
  }
});

// Update username for the current authenticated user
router.put('/me', async (req, res, next) => {
  try {
    const sub = req.auth?.sub;
    if (!sub) return res.status(401).json({ error: 'Unauthorized' });
    const input = updateUserSchema.parse(req.body);
    const user = await prisma.user.update({ where: { id: sub }, data: { username: input.username } });
    res.json(user);
  } catch (err) {
    next(err);
  }
});

export default router;
