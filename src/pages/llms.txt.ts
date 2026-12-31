import type { APIRoute } from 'astro';
import { SITE } from '@/consts';
import { formatCaseDate, getCases } from '@/utils/cases';
import { getPage, getPosts, postPath } from '@/utils/posts';

export const GET: APIRoute = async ({ site }) => {
  const line = (title: string, path: string, description: string) =>
    `- [${title}](${new URL(path, site).href}): ${description}`;
  const [home, about, cases, posts] = await Promise.all([getPage('home'), getPage('about'), getCases(), getPosts()]);

  return new Response(
    [
      `# ${SITE.name}（${SITE.title}）`,
      `> ${SITE.description}`,
      '## ページ',
      [
        line(home.data.title, '/', home.data.description),
        line(about.data.title, '/about/', about.data.description),
      ].join('\n'),
      ...(cases.length > 0
        ? [
            '## 実施例',
            cases
              .map(({ data }) => `- ${formatCaseDate(data.date)} ${data.event}（${data.place}）`)
              .join('\n'),
          ]
        : []),
      '## ブログ',
      posts.map((post) => line(post.data.title, postPath(post), post.data.description)).join('\n'),
    ].join('\n\n') + '\n',
  );
};
