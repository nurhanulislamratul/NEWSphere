import { prisma } from '@/lib/prisma';

export function parseMongoDate(val: any): Date | null {
  if (!val) return null;
  if (val instanceof Date) return isNaN(val.getTime()) ? null : val;
  if (typeof val === 'string' || typeof val === 'number') {
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : d;
  }
  if (typeof val === 'object' && val.$date) {
    const raw = typeof val.$date === 'object' && val.$date.$numberLong
      ? Number(val.$date.$numberLong)
      : val.$date;
    const d = new Date(raw);
    return isNaN(d.getTime()) ? null : d;
  }
  return null;
}

export function parseMongoInt(val: any): number {
  if (typeof val === 'number') return val;
  if (typeof val === 'object' && val !== null) {
    if (val.$numberInt !== undefined) return Number(val.$numberInt) || 0;
    if (val.$numberLong !== undefined) return Number(val.$numberLong) || 0;
  }
  return Number(val) || 0;
}

/**
 * Converts inline base64 data URLs to our cached binary image endpoint URL
 * so HTML / JSON payloads stay tiny (<100KB) and social previews work.
 */
export function toNewsImageUrl(
  id: string,
  featuredImage?: string | null,
  updatedAt?: Date | string | null
): string | null {
  if (!featuredImage) return null;
  if (featuredImage.startsWith('data:')) {
    const ts = updatedAt ? new Date(updatedAt).getTime() : 0;
    return ts ? `/api/news-image/${id}?v=${ts}` : `/api/news-image/${id}`;
  }
  return featuredImage;
}

export interface LightNewsDoc {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  featuredImage: string | null;
  categoryId: string;
  subCategoryId: string | null;
  authorId: string;
  status: string;
  isBreaking: boolean;
  isFeatured: boolean;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  viewCount: number;
  reporterName: string | null;
  authorTitle: string | null;
}

/**
 * Fetches News documents via MongoDB aggregation where any `data:` Base64 featuredImage
 * is projected SERVER-SIDE to `/api/news-image/<id>`, preventing multi-megabyte Base64
 * payloads from ever crossing the wire from MongoDB Atlas to Vercel.
 */
export async function findNewsLight(options: {
  match?: Record<string, any>;
  sort?: Record<string, 1 | -1>;
  skip?: number;
  limit?: number;
}): Promise<LightNewsDoc[]> {
  const pipeline: any[] = [];
  if (options.match && Object.keys(options.match).length > 0) {
    pipeline.push({ $match: options.match });
  }
  if (options.sort && Object.keys(options.sort).length > 0) {
    pipeline.push({ $sort: options.sort });
  }
  if (options.skip && options.skip > 0) {
    pipeline.push({ $skip: options.skip });
  }
  if (options.limit && options.limit > 0) {
    pipeline.push({ $limit: options.limit });
  }

  pipeline.push({
    $project: {
      _id: 1,
      title: 1,
      slug: 1,
      subtitle: 1,
      categoryId: 1,
      subCategoryId: 1,
      authorId: 1,
      status: 1,
      isBreaking: 1,
      isFeatured: 1,
      publishedAt: 1,
      createdAt: 1,
      updatedAt: 1,
      viewCount: 1,
      reporterName: 1,
      authorTitle: 1,
      featuredImage: {
        $cond: {
          if: {
            $eq: [
              { $substrCP: [{ $ifNull: ['$featuredImage', ''] }, 0, 5] },
              'data:',
            ],
          },
          then: { $concat: ['/api/news-image/', { $toString: '$_id' }] },
          else: '$featuredImage',
        },
      },
    },
  });

  const raw: any = await prisma.$runCommandRaw({
    aggregate: 'News',
    pipeline,
    cursor: {},
  });

  const docs: any[] = raw?.cursor?.firstBatch || [];
  return docs.map((d) => {
    const id = String(d._id);
    const createdAt = parseMongoDate(d.createdAt) || new Date();
    const updatedAt = parseMongoDate(d.updatedAt) || createdAt;
    const publishedAt = parseMongoDate(d.publishedAt);
    let featuredImage: string | null = typeof d.featuredImage === 'string' && d.featuredImage.trim() ? d.featuredImage : null;
    if (featuredImage && featuredImage.startsWith('/api/news-image/')) {
      featuredImage = `${featuredImage}?v=${updatedAt.getTime()}`;
    }

    return {
      id,
      title: d.title || '',
      slug: d.slug || '',
      subtitle: d.subtitle ?? null,
      featuredImage,
      categoryId: d.categoryId || '',
      subCategoryId: d.subCategoryId ?? null,
      authorId: d.authorId || '',
      status: d.status || 'PUBLISHED',
      isBreaking: !!d.isBreaking,
      isFeatured: !!d.isFeatured,
      publishedAt,
      createdAt,
      updatedAt,
      viewCount: parseMongoInt(d.viewCount),
      reporterName: d.reporterName ?? null,
      authorTitle: d.authorTitle ?? null,
    };
  });
}
