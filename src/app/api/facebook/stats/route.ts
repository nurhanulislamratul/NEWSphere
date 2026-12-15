import { NextResponse } from 'next/server';

const DEFAULT_PAGE_ID = '61597165270945';

function formatFollowers(count: number): string {
  return `${count.toLocaleString('en-US')} Followers`;
}

export async function GET() {
  const pageId = process.env.FACEBOOK_PAGE_ID || DEFAULT_PAGE_ID;
  const accessToken = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;

  // 1. Official Meta Graph API (100% accurate live followers when token is configured)
  if (accessToken) {
    try {
      const graphUrl = `https://graph.facebook.com/v21.0/${encodeURIComponent(pageId)}?fields=name,followers_count,fan_count&access_token=${encodeURIComponent(accessToken)}`;
      const res = await fetch(graphUrl, { next: { revalidate: 600 } });
      if (res.ok) {
        const data = await res.json();
        const rawCount =
          typeof data.followers_count === 'number'
            ? data.followers_count
            : typeof data.fan_count === 'number'
              ? data.fan_count
              : null;

        if (rawCount !== null) {
          return NextResponse.json(
            {
              pageId,
              name: data.name || 'NEWSphere',
              followersCount: rawCount,
              followersText: formatFollowers(rawCount),
              source: 'graph_api',
            },
            {
              headers: {
                'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=1200',
              },
            }
          );
        }
      }
    } catch {
      // Fall through to public metadata check
    }
  }

  // 2. Fallback: Try reading public follower count from official Facebook Page Plugin HTML / public meta
  try {
    const pageUrl = `https://www.facebook.com/${encodeURIComponent(pageId)}/`;
    const pluginUrl = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(pageUrl)}&tabs=&width=340&height=130&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false`;

    const res = await fetch(pluginUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      next: { revalidate: 600 },
    });

    if (res.ok) {
      const html = await res.text();
      // Matches patterns like "1,234 followers", "12K followers", "1.5M followers", "500 likes"
      const match = html.match(/([\d.,]+\s*[KMB]?)\s*(followers|likes)/i);
      if (match && match[1]) {
        const cleaned = match[1].trim();
        return NextResponse.json(
          {
            pageId,
            name: 'NEWSphere',
            followersCount: cleaned,
            followersText: `${cleaned} Followers`,
            source: 'public_plugin',
          },
          {
            headers: {
              'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=1200',
            },
          }
        );
      }
    }
  } catch {
    // Graceful fallback if network/Facebook blocks request
  }

  return NextResponse.json(
    {
      pageId,
      name: 'NEWSphere',
      followersCount: null,
      followersText: null,
      source: 'unavailable',
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    }
  );
}
