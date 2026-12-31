export const SITE = {
  title: 'Bistro Programming',
  name: 'ビストロプログラミング',
  description:
    'ビストロプログラミングは、2名の参加者がその場で与えられたテーマに沿って短い時間でプログラムを作る即興プログラミングです。',
  locale: 'ja_JP',
  ogImage: '/assets/images/OGP/default.png',
  /** 画像の文言を変えたら、ここも直す */
  ogImageAlt: 'ビストロプログラミング　10分でひと皿。炎の上がるフライパンから、プログラムのブロックと肉やエビ、野菜が宙に舞うイラスト',
  gaId: 'G-3LDNDNY4LE',
} as const;

export const SCRATCH_PROJECT = {
  title: 'ビストロプログラミングのお題＆応援（オンライン） remix',
  url: 'https://scratch.mit.edu/projects/618534838/',
} as const;

/** 実施例の登録フォーム（.github/ISSUE_TEMPLATE/case.yml） */
export const CASE_FORM_URL =
  'https://github.com/bistro-programming/bistro-programming.github.io/issues/new?template=case.yml';

export const NAV_ITEMS = [
  { label: '進め方', href: '/#how' },
  { label: 'ツール', href: '/#tools' },
  { label: '実施例', href: '/cases/' },
  { label: 'ブログ', href: '/blog/' },
] as const;
