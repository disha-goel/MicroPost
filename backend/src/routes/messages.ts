import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { ensureUserViaIdentity } from '../lib/ensureUser';

const router = Router();

const createMessageSchema = z.object({
  authorId: z.string().cuid().optional(),
  content: z.string().min(1).max(280),
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
  const input = createMessageSchema.parse(req.body);
    const authorId = (req.auth?.sub as string | undefined) ?? input.authorId;
  if (!authorId) throw new Error('Missing authorId (no auth and no authorId provided)');
    if (req.auth?.sub) {
      await ensureUserViaIdentity({
        provider: req.auth?.provider || process.env.NEON_ISSUER || 'neon',
        subject: authorId,
        email: req.auth?.email,
      });
    }
  const msg = await prisma.message.create({ data: { authorId, content: input.content } });
    res.status(201).json(msg);
  } catch (err) {
    next(err);
  }
});

router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const messages = await prisma.message.findMany({
      orderBy: { createdAt: 'desc' },
      include: { author: { select: { id: true, username: true } } },
    });

    const messageIds = messages.map((m) => m.id);
    const reactionCounts = await prisma.reaction.groupBy({
      by: ['messageId', 'type'],
      where: { messageId: { in: messageIds } },
      _count: { _all: true },
    });

    const countsMap = new Map<string, { like: number; dislike: number }>();
    for (const m of messages) countsMap.set(m.id, { like: 0, dislike: 0 });
    for (const r of reactionCounts) {
      const entry = countsMap.get(r.messageId)!;
      if (r.type === 'LIKE') entry.like = r._count._all;
      else entry.dislike = r._count._all;
    }

    const result = messages.map((m) => ({
      ...m,
      likes: countsMap.get(m.id)?.like ?? 0,
      dislikes: countsMap.get(m.id)?.dislike ?? 0,
    }));

    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
