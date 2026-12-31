// 「実施例」のIssueを src/content/cases/<Issue番号>.json に書き出す（.github/workflows/case.yml から実行）
//
// 載せるかどうかは「掲載OK」ラベルで決まる。ラベルを付けられるのはリポジトリの運営者だけ。
// リポジトリは公開で誰でもIssueを書けるため、運営者以外の操作で内容が公開されることがないようにしている。
import { randomUUID } from 'node:crypto';
import { appendFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const APPROVED = '掲載OK';
/** .github/ISSUE_TEMPLATE/case.yml の label と揃える */
export const FIELDS = {
  date: '開催日',
  event: 'イベント名',
  place: '場所',
  nickname: '登録者のニックネーム',
};
const MAX_LENGTH = 100;

/** 登録者が直せる間違い。メッセージをIssueのコメントで伝える */
export class InputError extends Error {}

/**
 * @returns 'publish' 掲載・更新する / 'remove' 載せない（載っていれば外す）
 *   'hold' 掲載中だが、運営者以外の編集なので反映しない / 'none' 何もしない
 */
export function decide({ action, approved, senderCanWrite, authorCanWrite }) {
  if (action === 'deleted') return 'remove';
  // 運営者が自分で登録したものは、確認なしで載せる
  const autoApprove = (action === 'opened' || action === 'labeled') && authorCanWrite;
  if (!approved && !(autoApprove && senderCanWrite)) return 'remove';
  return senderCanWrite ? 'publish' : 'hold';
}

function parseDate(text) {
  const match = text.normalize('NFKC').match(/(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})/);
  if (!match) return;
  const iso = `${match[1]}-${match[2].padStart(2, '0')}-${match[3].padStart(2, '0')}`;
  const date = new Date(`${iso}T00:00:00Z`);
  // 2月30日のような日付は、別の日に読み替えられるので除く
  if (!Number.isNaN(date.valueOf()) && date.toISOString().startsWith(iso)) return iso;
}

/** Issueフォームの本文（「### 見出し」と値の繰り返し）を読み取る */
export function parseIssue(body) {
  const keys = new Map(Object.entries(FIELDS).map(([key, label]) => [`### ${label}`, key]));
  const values = {};
  let current;
  for (const line of (body ?? '').split(/\r?\n/)) {
    const key = keys.get(line.trim());
    if (key && !(key in values)) {
      current = key;
      values[key] = '';
    } else if (current) {
      values[current] = `${values[current]} ${line}`.trim();
    }
  }

  const problems = [];
  for (const [key, label] of Object.entries(FIELDS)) {
    if (!values[key] || values[key] === '_No response_') problems.push(`「${label}」を書いてください。`);
    else if (values[key].length > MAX_LENGTH) problems.push(`「${label}」は${MAX_LENGTH}字までにしてください。`);
  }
  const date = parseDate(values.date ?? '');
  if (values.date && !date) problems.push('「開催日」を 2026-12-31 のような形で書いてください。');
  if (problems.length > 0) {
    throw new InputError(
      `${problems.map((problem) => `- ${problem}`).join('\n')}\n\n「### ${FIELDS.date}」のような見出しの行は、消さずに残してください。`,
    );
  }
  return { ...values, date };
}

async function main() {
  const { GITHUB_EVENT_PATH, GITHUB_REPOSITORY, GITHUB_TOKEN, GITHUB_OUTPUT } = process.env;
  const event = JSON.parse(await readFile(GITHUB_EVENT_PATH, 'utf8'));
  const { action, issue, sender } = event;

  const api = async (route, body, method = body ? 'POST' : 'GET') => {
    const response = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}${route}`, {
      method,
      headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: 'application/vnd.github+json' },
      body: body && JSON.stringify(body),
    });
    if (response.status === 404) return undefined;
    if (!response.ok) throw new Error(`${route}: HTTP ${response.status} ${await response.text()}`);
    return response.json();
  };
  const canWrite = async (login) => {
    const result = await api(`/collaborators/${encodeURIComponent(login)}/permission`);
    return ['admin', 'write'].includes(result?.permission);
  };

  // ラベルは今の状態を見る。本文は、操作した時点のもの（event）を使い、その後の書き換えを載せない
  const labels = action === 'deleted' ? [] : ((await api(`/issues/${issue.number}/labels`)) ?? []);
  const approved = labels.some(({ name }) => name === APPROVED);
  const decision = decide({
    action,
    approved,
    senderCanWrite: await canWrite(sender.login),
    authorCanWrite: await canWrite(issue.user.login),
  });

  const file = path.resolve('src/content/cases', `${issue.number}.json`);
  const before = await readFile(file, 'utf8').catch(() => undefined);
  const url = `https://${GITHUB_REPOSITORY.split('/')[1]}/cases/`;
  let changed = false;
  let message = '';

  if (decision === 'publish') {
    if (!approved) await api(`/issues/${issue.number}/labels`, { labels: [APPROVED] });
    try {
      const data = parseIssue(issue.body);
      const after = `${JSON.stringify(data, null, 2)}\n`;
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, after);
      changed = after !== before;
      // Issueの一覧で見分けられるようにする
      await api(`/issues/${issue.number}`, { title: `実施例: ${data.event}` }, 'PATCH');
      message = `公式サイトに反映しました。数分後に ${url} で見られます。\n\nこのIssueを編集するとサイトの内容も変わります。「${APPROVED}」ラベルを外すとサイトから消えます。`;
    } catch (error) {
      if (!(error instanceof InputError)) throw error;
      message = `まだサイトに反映できていません。このIssueを編集して、次の点を直してください。\n\n${error.message}`;
    }
  } else if (decision === 'hold') {
    message = `編集ありがとうございます。変更は、運営が確認してからサイトに反映します。\n\n運営の方へ：内容を確かめて「${APPROVED}」ラベルを付け直すと反映されます。`;
  } else if (before !== undefined) {
    await rm(file);
    changed = true;
    message = `公式サイトから外しました。「${APPROVED}」ラベルを付けると、もう一度掲載します。`;
  } else if (action === 'opened') {
    message = `登録ありがとうございます。運営が確認してから公式サイトに掲載します。\n\n運営の方へ：内容を確かめて「${APPROVED}」ラベルを付けると掲載されます。`;
  }

  const delimiter = randomUUID();
  await appendFile(GITHUB_OUTPUT, `changed=${changed}\nmessage<<${delimiter}\n${message}\n${delimiter}\n`);
  console.log({ decision, changed });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
