import { NextResponse } from 'next/server';
import ImageKit, { toFile } from '@imagekit/nodejs';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// Configure ImageKit if private key exists
const isImageKitConfigured = !!process.env.IMAGEKIT_PRIVATE_KEY;

let imagekit: ImageKit | null = null;

if (isImageKitConfigured) {
  imagekit = new ImageKit({
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY!,
  });
}

async function saveToMediaLibrary(record: {
  url: string;
  name: string;
  mimeType: string;
  size: number;
}) {
  try {
    // Avoid storing overly large data URLs (> 4 MB) that could bloat MongoDB responses
    if (record.url.startsWith('data:') && record.url.length > 4 * 1024 * 1024) {
      return;
    }
    await prisma.$runCommandRaw({
      update: 'MediaLibrary',
      updates: [
        {
          q: { url: record.url },
          u: {
            $set: {
              url: record.url,
              name: record.name,
              mimeType: record.mimeType,
              size: record.size,
              createdAt: { $date: new Date().toISOString() },
            },
          },
          upsert: true,
        },
      ],
    });
  } catch (err) {
    console.error('Failed to record uploaded media in MediaLibrary:', err);
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'অননুমোদিত অ্যাক্সেস' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    if (!file) {
      return NextResponse.json({ error: 'কোনো ফাইল পাওয়া যায়নি' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Sanitize filename to URL-friendly string preserving extension
    const ext = path.extname(file.name) || '.jpg';
    const cleanName = path.basename(file.name, ext).replace(/[^a-zA-Z0-9]/g, '_');
    const filename = `${Date.now()}-${cleanName || 'upload'}${ext.toLowerCase()}`;
    const mimeType = file.type || 'image/jpeg';

    // 1. If ImageKit is configured, upload to ImageKit.io
    if (isImageKitConfigured && imagekit) {
      try {
        const fileObj = await toFile(buffer, filename);
        const uploadResult = await imagekit.files.upload({
          file: fileObj,
          fileName: filename,
          folder: '/newsphere',
        });

        if (uploadResult && uploadResult.url) {
          await saveToMediaLibrary({
            url: uploadResult.url,
            name: file.name || filename,
            mimeType,
            size: buffer.length,
          });
          return NextResponse.json({ url: uploadResult.url });
        }
      } catch (err) {
        console.error('ImageKit upload error, falling back to local/data-url:', err);
      }
    }

    // 2. Fallback to Local Storage in public/uploads
    try {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      await mkdir(uploadDir, { recursive: true });
      const filePath = path.join(uploadDir, filename);
      await writeFile(filePath, buffer);

      const localUrl = `/uploads/${filename}`;
      await saveToMediaLibrary({
        url: localUrl,
        name: file.name || filename,
        mimeType,
        size: buffer.length,
      });

      return NextResponse.json({ url: localUrl });
    } catch (localErr) {
      console.error('Local file write error, falling back to Base64 Data URL:', localErr);

      // 3. Fallback to MongoDB MediaLibrary + cached binary route if local FS is read-only (Vercel)
      const base64Data = buffer.toString('base64');
      const dataUrl = `data:${mimeType};base64,${base64Data}`;
      const mediaId = crypto.randomUUID();

      try {
        await prisma.$runCommandRaw({
          insert: 'MediaLibrary',
          documents: [
            {
              _id: mediaId,
              url: dataUrl,
              name: file.name || filename,
              mimeType,
              size: buffer.length,
              createdAt: { $date: new Date().toISOString() },
            },
          ],
        });
        return NextResponse.json({ url: `/api/media-file/${mediaId}` });
      } catch (dbErr) {
        console.error('Failed to store uploaded media in MediaLibrary:', dbErr);
        return NextResponse.json({ url: dataUrl });
      }
    }
  } catch (error) {
    console.error('File upload general exception:', error);
    return NextResponse.json({ error: 'ফাইল আপলোড করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}
