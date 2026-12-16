import { PrismaClient } from '@prisma/client';

function getOptimizedDatabaseUrl(): string | undefined {
  const raw = process.env.DATABASE_URL;
  if (!raw || !raw.startsWith('mongodb')) return raw;
  try {
    const url = new URL(raw);
    if (!url.searchParams.has('serverSelectionTimeoutMS')) {
      url.searchParams.set('serverSelectionTimeoutMS', '8000');
    }
    if (!url.searchParams.has('connectTimeoutMS')) {
      url.searchParams.set('connectTimeoutMS', '8000');
    }
    if (!url.searchParams.has('socketTimeoutMS')) {
      url.searchParams.set('socketTimeoutMS', '15000');
    }
    if (!url.searchParams.has('maxPoolSize')) {
      url.searchParams.set('maxPoolSize', '10');
    }
    if (!url.searchParams.has('readPreference')) {
      url.searchParams.set('readPreference', 'primaryPreferred');
    }
    return url.toString();
  } catch {
    return raw;
  }
}

const globalForPrisma = global as unknown as { prisma: PrismaClient };
const optimizedUrl = getOptimizedDatabaseUrl();

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    ...(optimizedUrl ? { datasources: { db: { url: optimizedUrl } } } : {}),
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
} else if (!globalForPrisma.prisma) {
  globalForPrisma.prisma = prisma;
}

