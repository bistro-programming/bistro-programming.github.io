import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/blog',
    // ファイル名をそのままURLにする（既定では小文字に変換され、/blog/DojoConJP2022/ が変わってしまう）
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    /** GitHubのユーザー名。アイコンの表示にも使う */
    author: z.string(),
    categories: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/pages' }),
  schema: z.object({ title: z.string(), description: z.string() }),
});

/** トップページの各セクション。並び順と見た目は src/pages/index.astro で決める */
const home = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/home' }),
  schema: z.object({ title: z.string() }),
});

/** 実施例。Issueから scripts/sync-case.mjs が書き出す。ファイル名はIssue番号 */
const cases = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/cases' }),
  schema: z.object({
    date: z.coerce.date(),
    event: z.string(),
    place: z.string(),
    nickname: z.string(),
  }),
});

export const collections = { blog, pages, home, cases };
