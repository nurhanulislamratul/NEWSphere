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
      return new NextResponse('Missing image id', { status: 400 });
    }

    const news = await prisma.news.findUnique({
      where: { id },
      select: { featuredImage: true },
    });

    const img = news?.featuredImage;
    if (!img) {
      return new NextResponse('Image not found', { status: 404 });
    }

    if (img.startsWith('data:')) {
      const match = img.match(/^data:([^;]+);base64,(.+)$/);
      if (!match) {
        return new NextResponse('Invalid image data', { status: 400 });
      }
      const mimeType = match[1] || 'image/jpeg';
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

    // Redirect normal URLs
    const targetUrl = img.startsWith('http') ? img : new URL(img, req.url).toString();
    return NextResponse.redirect(targetUrl, 302);
  } catch (error) {
    console.error('Error serving news image:', error);
    return new NextResponse('Error loading image', { status: 500 });
  }
}
