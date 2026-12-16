import { prisma } from '@/lib/prisma';
import { toNewsImageUrl } from '@/lib/news-image';
import NewsForm from '@/components/news-form';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';
export const revalidate = 0; // Live fetch

export default async function EditNewsPage({ params }: { params: { id: string } }) {
  const news = await prisma.news.findUnique({
    where: { id: params.id },
    include: {
      tags: {
        include: {
          tag: true,
        },
      },
    },
  });

  if (!news) {
    notFound();
  }

  // Convert Date objects to strings & convert large inline Base64 images to cached binary URL
  // so Edit page loads instantly and PUT updates never hit Vercel's 4.5MB payload limit
  const serializedNews = {
    ...news,
    featuredImage: toNewsImageUrl(news.id, news.featuredImage, news.updatedAt),
    tags: (news.tags || [])
      .map((t: any) => ({ id: t.tag?.id || t.tagId, name: t.tag?.name || '' }))
      .filter((t: any) => t.name),
    createdAt: news.createdAt.toISOString(),
    updatedAt: news.updatedAt.toISOString(),
    publishedAt: news.publishedAt?.toISOString() || null,
    scheduledAt: news.scheduledAt?.toISOString() || null,
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Edit Post</h2>
        <p className="text-sm text-gray-500">Update and revise existing article details.</p>
      </div>

      <NewsForm initialData={serializedNews} newsId={params.id} />
    </div>
  );
}
