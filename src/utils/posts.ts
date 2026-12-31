import { getCollection, getEntry, render, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

/** 公開する記事を新しい順に返す。下書きは開発中だけ表示する */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('blog', ({ data }) => !import.meta.env.PROD || !data.draft);
  return posts.sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf() || b.id.localeCompare(a.id, 'en'),
  );
}

export const postPath = (post: Post) => `/blog/${post.id}/`;

export async function getPage(id: 'home' | 'about') {
  const page = await getEntry('pages', id);
  if (!page) throw new Error(`src/content/pages/${id}.md がありません`);
  return page;
}

export async function getHomeSection(id: 'how' | 'tools' | 'arrange' | 'venue' | 'try') {
  const section = await getEntry('home', id);
  if (!section) throw new Error(`src/content/home/${id}.md がありません`);
  const { Content } = await render(section);
  return { title: section.data.title, Content };
}

// frontmatterの日付はUTCの0時として読まれるので、表示もUTCで揃える
const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' });
  return (date: Date) => formatter.format(date);
};
export const formatDate = format({ year: 'numeric', month: 'short', day: 'numeric' });
export const formatMonthDay = format({ month: 'short', day: '2-digit' });
