/**
 * Prisma Client for Next.js
 * 
 * This file provides a singleton PrismaClient instance for use in Next.js.
 * It prevents multiple instances from being created during hot-reloading in development.
 * 
 * Usage in Next.js:
 * ```typescript
 * import { prisma } from '@my-triage-monorepo/db';
 * 
 * const tickets = await prisma.ticket.findMany();
 * ```
 */

import { PrismaClient } from '../generated/prisma';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env['NODE_ENV'] === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env['NODE_ENV'] !== 'production') globalForPrisma.prisma = prisma;
