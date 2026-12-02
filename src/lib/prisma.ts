import { PrismaClient } from '@prisma/client';

/**
 * True when a real database connection is configured. Demo/offline worktrees
 * have no .env.local, so callers can skip Prisma entirely and use the bundled
 * catalogue instead of logging a PrismaClientInitializationError.
 */
export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['query', 'error', 'warn']
        : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
