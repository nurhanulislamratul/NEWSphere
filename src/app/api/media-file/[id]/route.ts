import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    if (!id) {
      return new NextResponse('Missing media id', { status: 400 });
    }

    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const filter = isObjectId
      ? { $or: [{ _id: { $oid: id } }, { _id: id }] }
      : { _id: id };

    const rawRes: any = await prisma.$runCommandRaw({
      find: 'MediaLibrary',
      filter,
      limit: 1,
    });

    const doc = rawRes?.cursor?.firstBatch?.[0];
    const img: string | undefined = doc?.url;

    if (!img) {
      return new NextResponse('Media not found', { status: 404 });
    }

    if (img.startsWith('data:')) {
      const match = img.match(/^data:([^;]+);base64,(.+)$/);
      if (!match) {
        return new NextResponse('Invalid media data', { status: 400 });
      }
      const mimeType = match[1] || doc?.mimeType || 'image/jpeg';
      const buffer = Buffer.from(match[2], 'base64');

      return new NextResponse(buffer, {
        status: 200,
        headers: {
          'Content-Type': mimeType,
          'Content-Length': String(buffer.length),
          'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
        },
      });
    }

    const targetUrl = img.startsWith('http') ? img : new URL(img, req.url).toString();
    return NextResponse.redirect(targetUrl, 302);
  } catch (error) {
    console.error('Error serving media-file:', error);
    return new NextResponse('Error loading media', { status: 500 });
  }
}
