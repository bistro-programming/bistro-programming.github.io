import type { APIRoute } from 'astro';
import { getPosts, postPath } from '@/utils/posts';

// @astrojs/sitemap は sitemap-index.xml を出力するため、旧サイトと同じ /sitemap.xml を保つよう自前で生成する。
// src/pages/ に固定ページを追加したら、ここにも追加する。
const STATIC_PATHS = ['/', '/about/', '/cases/', '/blog/'];

export const GET: APIRoute = async ({ site }) => {
  const entries = [
    ...STATIC_PATHS.map((path) => ({ path, lastmod: undefined })),
    ...(await getPosts()).map((post) => ({
      path: postPath(post),
      lastmod: (post.data.updatedDate ?? post.data.pubDate).toISOString(),
    })),
  ];
  const urls = entries.map(
    ({ path, lastmod }) =>
      `<url><loc>${new URL(path, site).href}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`,
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
