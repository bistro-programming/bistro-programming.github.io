import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { render } from 'astro:content';
import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { SITE } from '@/consts';
import { getPosts, postPath } from '@/utils/posts';

export const GET: APIRoute = async ({ site }) => {
  const container = await AstroContainer.create();
  const posts = (await getPosts()).slice(0, 10);

  return rss({
    title: SITE.title,
    description: SITE.description,
    site: site!,
    items: await Promise.all(
      posts.map(async (post) => {
        const { Content } = await render(post);
        const html = await container.renderToString(Content);
        return {
          title: post.data.title,
          description: post.data.description,
          pubDate: post.data.pubDate,
          link: postPath(post),
          categories: post.data.categories,
          // フィードリーダーで読めるよう、サイト内のURLを絶対URLにする（srcsetは不要なので除く）
          content: html
            .replace(/^<!DOCTYPE html>/i, '')
            .replace(/ srcset="[^"]*"/g, '')
            .replace(/ (href|src)="\/(?!\/)/g, ` $1="${site!.origin}/`),
        };
      }),
    ),
    customData: '<language>ja</language>',
  });
};
