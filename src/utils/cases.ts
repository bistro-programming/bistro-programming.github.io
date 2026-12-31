import { getCollection, type CollectionEntry } from 'astro:content';

export type Case = CollectionEntry<'cases'>;

/** 実施例を開催日の新しい順に返す */
export async function getCases(): Promise<Case[]> {
  const cases = await getCollection('cases');
  return cases.sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf() || Number(b.id) - Number(a.id),
  );
}

const formatter = new Intl.DateTimeFormat('ja-JP', { dateStyle: 'long', timeZone: 'UTC' });
export const formatCaseDate = (date: Date) => formatter.format(date);
