import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { decide, FIELDS, InputError, parseIssue } from './sync-case.mjs';

const make = (over = {}) => {
  const values = { date: '2022/11/27', event: 'DojoCon Japan 2022', place: '富山市', nickname: 'わか', ...over };
  return Object.entries(FIELDS).map(([key, label]) => `### ${label}\n\n${values[key]}`).join('\r\n\r\n');
};

test('フォームの見出しと FIELDS が揃っている', async () => {
  const form = await readFile(new URL('../.github/ISSUE_TEMPLATE/case.yml', import.meta.url), 'utf8');
  const labels = [...form.matchAll(/^ {6}label: (.+)$/gm)].map((match) => match[1]);
  assert.deepEqual(labels, Object.values(FIELDS));
});

test('フォームの文言が、日付や数値として読まれない', async () => {
  // 1つでも文字列でない値があると、GitHubはフォームを表示しない
  const form = await readFile(new URL('../.github/ISSUE_TEMPLATE/case.yml', import.meta.url), 'utf8');
  assert.doesNotMatch(form, /^ +(label|description|placeholder): *([\d.:-]+|true|false|yes|no|on|off|null|~)? *$/im);
});

test('運営者の確認なしに、他の人の登録や編集は載らない', () => {
  const base = { approved: false, senderCanWrite: false, authorCanWrite: false };
  assert.equal(decide({ ...base, action: 'opened' }), 'remove');
  assert.equal(decide({ ...base, action: 'labeled' }), 'remove');
  assert.equal(decide({ ...base, action: 'edited', approved: true }), 'hold');
  // 運営者が、他の人の登録に「実施例」ラベルを付けただけ
  assert.equal(decide({ ...base, action: 'labeled', senderCanWrite: true }), 'remove');
});

test('運営者の登録・承認・編集は載り、ラベルを外すと消える', () => {
  const owner = { approved: false, senderCanWrite: true, authorCanWrite: true };
  assert.equal(decide({ ...owner, action: 'opened' }), 'publish');
  assert.equal(decide({ ...owner, action: 'labeled', approved: true, authorCanWrite: false }), 'publish');
  assert.equal(decide({ ...owner, action: 'edited', approved: true }), 'publish');
  assert.equal(decide({ ...owner, action: 'edited' }), 'remove');
  assert.equal(decide({ ...owner, action: 'unlabeled' }), 'remove');
  assert.equal(decide({ ...owner, action: 'deleted', approved: true }), 'remove');
});

test('本文を読み取る', () => {
  assert.deepEqual(parseIssue(make()), {
    date: '2022-11-27',
    event: 'DojoCon Japan 2022',
    place: '富山市',
    nickname: 'わか',
  });
  assert.equal(parseIssue(make({ date: '２０２６年１月２日' })).date, '2026-01-02');
});

test('足りないところや間違いを伝える', () => {
  assert.throws(() => parseIssue(make({ date: '2026-02-30' })), /2026-12-31 のような形/);
  assert.throws(() => parseIssue(make({ place: '_No response_' })), /「場所」/);
  assert.throws(() => parseIssue(make({ event: 'あ'.repeat(101) })), /100字まで/);
  assert.throws(() => parseIssue(null), InputError);
});
