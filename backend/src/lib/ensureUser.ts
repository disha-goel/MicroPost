import { prisma } from './prisma';

type IdentityInput = {
  provider: string
  subject: string
  email?: string
  usernameHint?: string
}

export async function ensureUserViaIdentity({ provider, subject, email, usernameHint }: IdentityInput) {
  // Try existing identity
  const existing = await prisma.identity.findUnique({
    where: { provider_subject: { provider, subject } },
    include: { user: true },
  })
  if (existing) {
    if (email && existing.user.email !== email) {
      await prisma.user.update({ where: { id: existing.userId }, data: { email } })
      return { ...existing.user, email }
    }
    return existing.user
  }

  // If not found, try to attach by email
  if (email) {
    const byEmail = await prisma.user.findUnique({ where: { email } })
    if (byEmail) {
      await prisma.identity.create({ data: { provider, subject, userId: byEmail.id } })
      return byEmail
    }
  }

  const usernameBase = usernameHint?.split('@')[0] ?? email?.split('@')[0] ?? `user_${subject.slice(-6)}`
  let username = usernameBase
  for (let i = 0; i < 3; i++) {
    try {
      return await prisma.$transaction(async (tx) => {
        const user = await tx.user.create({ data: { id: subject, username, email } }).catch(async () => {
          return tx.user.create({ data: { username, email } })
        })
        await tx.identity.create({ data: { provider, subject, userId: user.id } })
        return user
      })
    } catch (e: any) {
      if (e?.code === 'P2002') {
        username = `${usernameBase}${Math.floor(Math.random() * 1000)}`
        continue
      }
      throw e
    }
  }
  // Last attempt
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({ data: { id: subject, username, email } }).catch(async () => {
      return tx.user.create({ data: { username, email } })
    })
    await tx.identity.create({ data: { provider, subject, userId: user.id } })
    return user
  })
}

// Back-compat shim
export async function ensureUser(id: string, usernameHint?: string, email?: string) {
  return ensureUserViaIdentity({ provider: 'neon', subject: id, email, usernameHint })
}
