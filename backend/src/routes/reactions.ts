import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { ensureUserViaIdentity } from '../lib/ensureUser';

const router = Router();

const reactSchema = z.object({
  userId: z.string().cuid().optional(),
  messageId: z.string().cuid(),
});

router.post('/like', async (req: Request, res: Response, next: NextFunction) => {
  try {
  const parsed = reactSchema.parse(req.body);
  const userId = (req.auth?.sub as string | undefined) ?? parsed.userId;
  if (!userId) throw new Error('Missing userId (no auth and no userId provided)');
    const messageId = parsed.messageId;
    if (req.auth?.sub) {
      await ensureUserViaIdentity({
        provider: req.auth?.provider || process.env.NEON_ISSUER || 'neon',
        subject: userId,
        email: req.auth?.email,
      });
    }
    const reaction = await prisma.reaction.upsert({
      where: { userId_messageId: { userId, messageId } },
      update: { type: 'LIKE' },
      create: { userId, messageId, type: 'LIKE' },
    });
    res.status(201).json(reaction);
  } catch (err) {
    next(err);
  }
});

router.post('/dislike', async (req: Request, res: Response, next: NextFunction) => {
  try {
  const parsed = reactSchema.parse(req.body);
  const userId = (req.auth?.sub as string | undefined) ?? parsed.userId;
  if (!userId) throw new Error('Missing userId (no auth and no userId provided)');
    const messageId = parsed.messageId;
    if (req.auth?.sub) {
      await ensureUserViaIdentity({
        provider: req.auth?.provider || process.env.NEON_ISSUER || 'neon',
        subject: userId,
        email: req.auth?.email,
      });
    }
    const reaction = await prisma.reaction.upsert({
      where: { userId_messageId: { userId, messageId } },
      update: { type: 'DISLIKE' },
      create: { userId, messageId, type: 'DISLIKE' },
    });
    res.status(201).json(reaction);
  } catch (err) {
    next(err);
  }
});

router.post('/clear', async (req: Request, res: Response, next: NextFunction) => {
  try {
  const parsed = reactSchema.parse(req.body);
  const userId = (req.auth?.sub as string | undefined) ?? parsed.userId;
  if (!userId) throw new Error('Missing userId (no auth and no userId provided)');
  const messageId = parsed.messageId;
    await prisma.reaction.delete({ where: { userId_messageId: { userId, messageId } } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
