import { NextResponse } from 'next/server';
import { readdir, stat, unlink } from 'fs/promises';
import path from 'path';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

function formatBytes(bytes: number) {
  if (!bytes || bytes <= 0) return 'অজ্ঞাত';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function formatDate(date: Date) {
  try {
    return date.toLocaleDateString('bn-BD', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return 'সম্প্রতি';
  }
}

function safeFileNameFromUrl(url: string, fallback = 'Image') {
  if (url.startsWith('data:')) return fallback;
  const raw = url.split('/').pop()?.split('?')[0] || fallback;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function parseMongoDate(val: any): Date {
  if (!val) return new Date(0);
  if (val instanceof Date) return val;
  if (typeof val === 'string' || typeof val === 'number') return new Date(val);
  if (typeof val === 'object' && val.$date) return new Date(val.$date);
  return new Date(0);
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'অননুমোদিত অ্যাক্সেস' }, { status: 401 });
    }

    const itemsMap = new Map<
      string,
      {
        id: string;
        url: string;
        name: string;
        date?: string;
        size?: string;
        dimensions?: string;
        type?: string;
        timestamp: number;
      }
    >();

    const upsertItem = (item: {
      id: string;
      url: string;
      name: string;
      date?: string;
      size?: string;
      dimensions?: string;
      type?: string;
      timestamp: number;
    }) => {
      if (!item.url || typeof item.url !== 'string') return;
      const existing = itemsMap.get(item.url);
      if (!existing || item.timestamp > existing.timestamp) {
        itemsMap.set(item.url, item);
      }
    };

    // 1. Fetch all persistently tracked uploads from MongoDB MediaLibrary collection
    try {
      const rawRes: any = await prisma.$runCommandRaw({
        find: 'MediaLibrary',
        sort: { createdAt: -1 },
        limit: 500,
      });
      const docs = rawRes?.cursor?.firstBatch;
      if (Array.isArray(docs)) {
        for (const doc of docs) {
          if (doc?.url && typeof doc.url === 'string') {
            const dt = parseMongoDate(doc.createdAt);
            upsertItem({
              id: `ml-${doc._id?.$oid || doc._id || doc.name || dt.getTime()}`,
              url: doc.url,
              name: doc.name || safeFileNameFromUrl(doc.url, 'Uploaded Image'),
              date: dt.getTime() > 0 ? formatDate(dt) : 'সম্প্রতি',
              size: typeof doc.size === 'number' ? formatBytes(doc.size) : 'অজ্ঞাত',
              dimensions: '',
              type: doc.mimeType || 'image/jpeg',
              timestamp: dt.getTime() || Date.now(),
            });
          }
        }
      }
    } catch (e) {
      // Ignore if MediaLibrary collection doesn't exist yet
    }

    // 2. Fetch images from local public/uploads directory sorted by newest first
    try {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      const files = await readdir(uploadDir);
      const fileEntries = await Promise.all(
        files
          .filter((file) => /\.(jpg|jpeg|png|webp|gif|svg|avif)$/i.test(file))
          .map(async (file) => {
            const filePath = path.join(uploadDir, file);
            const fileStat = await stat(filePath).catch(() => null);
            return { file, fileStat };
          })
      );

      for (const { file, fileStat } of fileEntries) {
        const fileUrl = `/uploads/${file}`;
        const ext = file.split('.').pop()?.toLowerCase() || 'jpeg';
        const mtime = fileStat ? fileStat.mtime : new Date(0);
        upsertItem({
          id: `upload-${file}`,
          url: fileUrl,
          name: file,
          date: fileStat ? formatDate(mtime) : 'সম্প্রতি',
          size: fileStat ? formatBytes(fileStat.size) : 'অজ্ঞাত',
          dimensions: '',
          type: `image/${ext}`,
          timestamp: mtime.getTime(),
        });
      }
    } catch {
      // Ignore if dir doesn't exist
    }

    // 3. Fetch images from DB News (featuredImage + inline content images)
    try {
      const newsImages = await prisma.news.findMany({
        where: {
          OR: [
            { featuredImage: { not: null } },
            { content: { contains: '<img' } },
          ],
        },
        select: { id: true, featuredImage: true, content: true, title: true, createdAt: true, publishedAt: true },
        take: 600,
        orderBy: { createdAt: 'desc' },
      });

      for (const item of newsImages) {
        const dt = item.publishedAt || item.createdAt || new Date(0);
        if (item.featuredImage && item.featuredImage.trim()) {
          const url = item.featuredImage.trim();
          upsertItem({
            id: `news-${item.id}`,
            url,
            name: safeFileNameFromUrl(url, item.title || 'News Image'),
            date: formatDate(dt),
            size: '',
            dimensions: '',
            type: 'image/jpeg',
            timestamp: dt.getTime(),
          });
        }

        if (item.content && item.content.includes('<img')) {
          const imgRegex = /<img[^>]+src=["']([^"']+)["']/gi;
          let m: RegExpExecArray | null;
          let idx = 0;
          while ((m = imgRegex.exec(item.content)) !== null) {
            const url = m[1]?.trim();
            if (url && !url.startsWith('blob:')) {
              upsertItem({
                id: `news-inline-${item.id}-${idx++}`,
                url,
                name: safeFileNameFromUrl(url, 'Article Image'),
                date: formatDate(dt),
                size: '',
                dimensions: '',
                type: 'image/jpeg',
                timestamp: dt.getTime() - 1,
              });
            }
          }
        }
      }
    } catch {
      // Ignore
    }

    // 4. Fetch images from GalleryPhoto
    try {
      const galleryPhotos = await prisma.galleryPhoto.findMany({
        take: 200,
        orderBy: { createdAt: 'desc' },
      });

      for (const gp of galleryPhotos) {
        if (gp.imageUrl && gp.imageUrl.trim()) {
          const url = gp.imageUrl.trim();
          upsertItem({
            id: `gallery-${gp.id}`,
            url,
            name: gp.caption || safeFileNameFromUrl(url, 'Gallery Photo'),
            date: formatDate(gp.createdAt),
            size: '',
            dimensions: '',
            type: 'image/jpeg',
            timestamp: gp.createdAt.getTime(),
          });
        }
      }
    } catch {
      // Ignore
    }

    // 5. Fetch images from Advertisements
    try {
      const ads = await prisma.advertisement.findMany({
        take: 100,
        orderBy: { createdAt: 'desc' },
      });

      for (const ad of ads) {
        if (ad.imageUrl && ad.imageUrl.trim()) {
          const url = ad.imageUrl.trim();
          upsertItem({
            id: `ad-${ad.id}`,
            url,
            name: ad.title || safeFileNameFromUrl(url, 'Advertisement'),
            date: formatDate(ad.createdAt),
            size: '',
            dimensions: '',
            type: 'image/jpeg',
            timestamp: ad.createdAt.getTime(),
          });
        }
      }
    } catch {
      // Ignore
    }

    // 6. Fetch images from Epaper issues
    try {
      const epapers = await prisma.epaperIssue.findMany({
        take: 50,
        orderBy: { date: 'desc' },
      });

      for (const ep of epapers) {
        const addUrl = (url: string, idx = 0) => {
          if (url && url.trim()) {
            const cleanUrl = url.trim();
            upsertItem({
              id: `epaper-${ep.id}-${idx}`,
              url: cleanUrl,
              name: safeFileNameFromUrl(cleanUrl, 'Epaper'),
              date: formatDate(ep.date),
              size: '',
              dimensions: '',
              type: 'image/png',
              timestamp: ep.date.getTime(),
            });
          }
        };

        if (ep.imageUrl) addUrl(ep.imageUrl, 0);
        if (ep.imageUrls) {
          try {
            const parsed = JSON.parse(ep.imageUrls);
            if (Array.isArray(parsed)) {
              parsed.forEach((url: string, i: number) => addUrl(url, i + 1));
            }
          } catch {
            ep.imageUrls.split(',').forEach((url: string, i: number) => addUrl(url, i + 1));
          }
        }
      }
    } catch {
      // Ignore
    }

    // 7. Include tracked public/images banners so admins can reuse them too
    try {
      const imagesDir = path.join(process.cwd(), 'public', 'images');
      const files = await readdir(imagesDir);
      for (const file of files) {
        if (/\.(jpg|jpeg|png|webp|gif|svg|avif)$/i.test(file)) {
          const filePath = path.join(imagesDir, file);
          const fileStat = await stat(filePath).catch(() => null);
          const fileUrl = `/images/${file}`;
          const ext = file.split('.').pop()?.toLowerCase() || 'png';
          upsertItem({
            id: `img-${file}`,
            url: fileUrl,
            name: file,
            date: fileStat ? formatDate(fileStat.mtime) : 'সম্প্রতি',
            size: fileStat ? formatBytes(fileStat.size) : 'অজ্ঞাত',
            dimensions: '',
            type: `image/${ext}`,
            timestamp: fileStat ? fileStat.mtime.getTime() : 0,
          });
        }
      }
    } catch {
      // Ignore
    }

    const mediaList = Array.from(itemsMap.values())
      .sort((a, b) => b.timestamp - a.timestamp)
      .map(({ timestamp: _ts, ...rest }) => rest);

    return NextResponse.json(mediaList, {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  } catch (error) {
    console.error('Fetch media list error:', error);
    return NextResponse.json({ error: 'মিডিয়া লোড করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'অননুমোদিত অ্যাক্সেস' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const url = searchParams.get('url');

    if (!url) {
      return NextResponse.json({ error: 'ইউআরএল প্রদান করুন' }, { status: 400 });
    }

    // 1. Delete from MongoDB MediaLibrary collection
    try {
      await prisma.$runCommandRaw({
        delete: 'MediaLibrary',
        deletes: [{ q: { url }, limit: 0 }],
      });
    } catch {
      // Ignore
    }

    // 2. Delete local file if stored in /uploads/
    if (url.startsWith('/uploads/')) {
      const filename = path.basename(url);
      const filePath = path.join(process.cwd(), 'public', 'uploads', filename);
      await unlink(filePath).catch(() => null);
    }

    // 3. Clear matching featuredImage references in news DB
    try {
      await prisma.news.updateMany({
        where: { featuredImage: url },
        data: { featuredImage: null },
      });
    } catch {
      // Ignore
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'ফাইল মুছতে ব্যর্থ হয়েছে' }, { status: 500 });
  }
}
