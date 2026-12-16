import { prisma } from '@/lib/prisma';
import PublicHeader from '@/components/public-header';
import PublicFooter from '@/components/public-footer';
import PhotoGrid from '@/components/photo-grid';

export const revalidate = 600; // 10-min Vercel Edge ISR

const FALLBACK_PHOTOS = [
  {
    id: 'ph-1',
    imageUrl: 'https://images.unsplash.com/photo-1596895111956-bf1cf0599ce5?q=80&w=1200&auto=format&fit=crop',
    caption: 'রূপসা সেতুতে সূর্যাস্তের রক্তিম আভা ও খুলনা শহরের গোধূলিলগ্নের নান্দনিক রূপ',
    credit: 'NEWSphere ফটো ডেস্ক',
  },
  {
    id: 'ph-2',
    imageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=800&auto=format&fit=crop',
    caption: 'সুন্দরবনের জীববৈচিত্র্য ও নদীতীরে হরিণের অবাধ বিচরণ চিত্র',
    credit: 'এম এ রহমান',
  },
  {
    id: 'ph-3',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop',
    caption: 'উপকূলীয় জনপদে নতুন সোনালী ধানের ক্ষেত ও স্থানীয় কৃষকের হাসি',
    credit: 'গেজেট বিশেষ প্রতিনিধি',
  },
  {
    id: 'ph-4',
    imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=800&auto=format&fit=crop',
    caption: 'কুয়াশাচ্ছন্ন কুঁড়ি ভোরে ভৈরব নদীর তীরে মাঝিদের ব্যস্ত কর্মসংস্থান',
    credit: 'আরিফ হোসেন',
  },
  {
    id: 'ph-5',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=800&auto=format&fit=crop',
    caption: 'দক্ষিণাঞ্চলের নদী উপকূলে গোধূলি বেলার শান্ত নিবিড় পরিবেশ',
    credit: 'ফটো গ্যালারি খুলনা',
  },
];

export default async function PublicPhotoGallery() {
  let dbPhotos: any[] = [];
  try {
    dbPhotos = await prisma.galleryPhoto.findMany({
      orderBy: { createdAt: 'desc' },
    });
  } catch (err) {
    console.error('Error fetching gallery photos:', err);
  }

  const combinedPhotos: any[] = [];

  if (dbPhotos && dbPhotos.length > 0) {
    dbPhotos.forEach((ph) => {
      if (ph.imageUrl) {
        combinedPhotos.push({
          id: ph.id,
          imageUrl: ph.imageUrl,
          caption: ph.caption || 'ছবিতে খবর',
          credit: ph.credit || 'NEWSphere',
        });
      }
    });
  }

  const photos = combinedPhotos.length > 0 ? combinedPhotos : FALLBACK_PHOTOS;

  return (
    <div className="flex flex-col min-h-screen bg-white font-sans text-[#000000]">
      <PublicHeader />

      <main className="flex-grow w-full max-w-[1400px] mx-auto px-2.5 sm:px-6 lg:px-8 py-6 space-y-6">
        <div className="border-b-2 border-[#d1d5db] pb-1.5 mb-6">
          <h1 className="text-[24px] sm:text-[28px] font-bold text-[#000000] leading-none flex items-center gap-2" style={{ margin: 0 }}>
            <img
              src="/favicon.png"
              alt=""
              aria-hidden="true"
              className="w-6 h-6 sm:w-7 sm:h-7 object-contain shrink-0 -mt-[1px]"
            />
            <span>ছবি</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1 font-medium">
            NEWSphere ছবি — বিভিন্ন ইভেন্ট ও খবরের ছবিসমূহ
          </p>
        </div>

        <PhotoGrid photos={photos} />
      </main>

      <PublicFooter />
    </div>
  );
}
