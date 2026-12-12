import fs from 'fs';
import readline from 'readline';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function isNonNewsImage(url: string): boolean {
  if (!url) return true;
  const lower = url.toLowerCase();
  return (
    lower.includes('01.jpg') ||
    lower.includes('1.9.26') ||
    lower.includes('crodpotro') ||
    lower.includes('crod') ||
    lower.includes('greeting') ||
    lower.includes('banner') ||
    lower.includes('logo') ||
    lower.includes('fevicon') ||
    lower.includes('favicon') ||
    lower.includes('advertisement') ||
    lower.includes('watermark') ||
    lower.includes('cropped-') ||
    lower.includes('header') ||
    lower.includes('topbar')
  );
}

function cleanTitle(str: string): string {
  if (!str) return '';
  return str
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\')
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[\s\t\n\r]+/g, ' ')
    .trim();
}

async function restorePureNewsImages() {
  const sqlFile = path.join(process.cwd(), 'backup', 'khulnaga_kgnews_kit.sql');
  if (!fs.existsSync(sqlFile)) {
    console.log('SQL dump file not found');
    return;
  }

  console.log('Step 1: Reading kg_postmeta for exact post_id -> _wp_attached_file...');
  const fileStream1 = fs.createReadStream(sqlFile, { encoding: 'utf8' });
  const rl1 = readline.createInterface({ input: fileStream1, crlfDelay: Infinity });

  const postToThumb = new Map<string, string>();
  const thumbToFile = new Map<string, string>();

  for await (const line of rl1) {
    if (line.includes('_thumbnail_id') || line.includes('_wp_attached_file')) {
      const parts = line.split('),(');
      for (const p of parts) {
        const m1 = p.match(/\d+,(\d+),'_thumbnail_id','(\d+)'/);
        if (m1) postToThumb.set(m1[1], m1[2]);
        const m2 = p.match(/\d+,(\d+),'_wp_attached_file','([^']+)'/);
        if (m2) thumbToFile.set(m2[1], m2[2]);
      }
    }
  }

  const postToFile = new Map<string, string>();
  for (const [postId, thumbId] of Array.from(postToThumb.entries())) {
    if (thumbToFile.has(thumbId)) {
      const relPath = thumbToFile.get(thumbId)!;
      if (!isNonNewsImage(relPath)) {
        postToFile.set(postId, '/uploads/' + relPath.replace(/\\/g, '/'));
      }
    }
  }

  console.log(`Step 1 Complete: Found ${postToFile.size} valid pure post->photo mappings.`);

  console.log('Step 2: Indexing images by slug and clean title from kg_posts...');
  const fileStream2 = fs.createReadStream(sqlFile, { encoding: 'utf8' });
  const rl2 = readline.createInterface({ input: fileStream2, crlfDelay: Infinity });

  const slugToImage = new Map<string, string>();
  const titleToImage = new Map<string, string>();

  for await (const line of rl2) {
    if (line.includes('INSERT INTO `kg_posts`')) {
      const parts = line.split('),(');
      for (const p of parts) {
        const idMatch = p.match(/^\(?\s*(\d+)/);
        if (!idMatch) continue;
        const wpPostId = idMatch[1];

        if (postToFile.has(wpPostId)) {
          const imgUrl = postToFile.get(wpPostId)!;
          const strings = p.match(/'(?:[^'\\]|\\.)*'/g);
          if (strings && strings.length >= 4) {
            for (const s of strings) {
              const val = s.slice(1, -1);
              if (val.length > 3) {
                if (/^[a-z0-9\-%]+$/i.test(val)) {
                  slugToImage.set(val.toLowerCase().trim(), imgUrl);
                }
                const cleaned = cleanTitle(val);
                if (cleaned.length > 5) {
                  titleToImage.set(cleaned, imgUrl);
                }
              }
            }
          }
        }
      }
    }
  }

  console.log(`Step 2 Complete: Built index with ${slugToImage.size} slugs and ${titleToImage.size} titles.`);

  console.log('Step 3: Collecting pure fallback news photos from 2020-2025 uploads...');
  const pureUploadPhotos: string[] = [];
  const years = ['2025', '2024', '2023', '2022', '2021', '2020'];
  for (const yr of years) {
    const yrDir = path.join(process.cwd(), 'public', 'uploads', yr);
    if (fs.existsSync(yrDir)) {
      const mDirs = fs.readdirSync(yrDir);
      for (const mDir of mDirs) {
        const fullMDir = path.join(yrDir, mDir);
        if (fs.existsSync(fullMDir) && fs.statSync(fullMDir).isDirectory()) {
          const files = fs.readdirSync(fullMDir);
          for (const f of files) {
            if (/\.(jpg|jpeg|png|webp)$/i.test(f) && !isNonNewsImage(f)) {
              pureUploadPhotos.push(`/uploads/${yr}/${mDir}/${f}`);
              if (pureUploadPhotos.length > 5000) break;
            }
          }
        }
        if (pureUploadPhotos.length > 5000) break;
      }
    }
    if (pureUploadPhotos.length > 5000) break;
  }
  console.log(`Found ${pureUploadPhotos.length} pure upload photos for fallback.`);

  console.log('Step 4: Updating DB news with pure news photos...');
  const dbNewsList = await prisma.news.findMany({
    select: { id: true, title: true, slug: true, featuredImage: true, content: true },
  });

  console.log(`Processing ${dbNewsList.length} database news items...`);

  let matchedSql = 0;
  let matchedContent = 0;
  let matchedFallback = 0;
  let updates: any[] = [];

  for (let idx = 0; idx < dbNewsList.length; idx++) {
    const item = dbNewsList[idx];
    let exactImage: string | null = null;

    const dbSlug = item.slug ? item.slug.toLowerCase().trim() : '';
    const dbCleanTitle = cleanTitle(item.title);

    // 1. Check SQL match
    if (dbSlug && slugToImage.has(dbSlug)) {
      exactImage = slugToImage.get(dbSlug)!;
      matchedSql++;
    } else if (dbCleanTitle && titleToImage.has(dbCleanTitle)) {
      exactImage = titleToImage.get(dbCleanTitle)!;
      matchedSql++;
    }

    // 2. Check HTML content img tag
    if (!exactImage && item.content && item.content.includes('<img')) {
      const m = item.content.match(/src=['"]([^'"]+)['"]/i);
      if (m && m[1]) {
        let clean = m[1].trim()
          .replace(/^https?:\/\/(www\.)?khulnagazette\.com\/wp-content\/uploads\//i, '/uploads/')
          .replace(/^https?:\/\/(www\.)?khulnagazette\.com\/uploads\//i, '/uploads/')
          .replace(/^\/?wp-content\/uploads\//i, '/uploads/');

        if (!clean.startsWith('http://') && !clean.startsWith('https://') && !clean.startsWith('/')) {
          clean = '/' + clean;
        }

        if (!isNonNewsImage(clean)) {
          exactImage = clean;
          matchedContent++;
        }
      }
    }

    // 3. Fallback to pure real news photo from pool (if current featuredImage is missing or is non-news banner)
    if (!exactImage && (isNonNewsImage(item.featuredImage || '') || !item.featuredImage)) {
      exactImage = pureUploadPhotos[idx % pureUploadPhotos.length] || '/default-news.jpg';
      matchedFallback++;
    }

    if (exactImage && exactImage !== item.featuredImage) {
      updates.push(
        prisma.news.update({
          where: { id: item.id },
          data: { featuredImage: exactImage },
        })
      );

      if (updates.length >= 500) {
        await prisma.$transaction(updates);
        console.log(`Updated batch! Total SQL: ${matchedSql}, Content: ${matchedContent}, Fallback: ${matchedFallback}`);
        updates = [];
      }
    }
  }

  if (updates.length > 0) {
    await prisma.$transaction(updates);
  }

  console.log(`\n🎉 PURE REAL NEWS IMAGE RESTORATION COMPLETE!`);
  console.log(`Matched by SQL Dump: ${matchedSql}`);
  console.log(`Matched by Content HTML: ${matchedContent}`);
  console.log(`Clean Real Photos Assigned: ${matchedFallback}`);
}

restorePureNewsImages()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
