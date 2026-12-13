// publish-public.mjs - refresh the public copy (github.com/smokingames/sg-engine-knowledge)
// from origin/main of this private repo, leaving out the business, licensing and Steam
// market pages. The public copy has its own history: one commit per refresh, so pages
// that were never public cannot be reached through old commits.
//
//   node publish-public.mjs            show what would be published, push nothing
//   node publish-public.mjs --push     publish (needs GITHUB_TOKEN with push rights)
//   node publish-public.mjs --push --fresh
//                                      start the public history again from one commit and
//                                      delete every other public branch (force push)
//
// Run `git fetch origin` first: it publishes origin/main, not your working files.
// No dependencies; uses a separate git index, so your working files are not touched.
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const PUBLIC = 'https://github.com/smokingames/sg-engine-knowledge.git';
const SOURCE = 'origin/main';
const EXCLUDE = ['business/', 'licensing/', 'steam/market-'];   // path starts, so every steam/market-<date>/ folder too
const DROP_README_SECTIONS = ['business', 'licensing'];
const push = process.argv.includes('--push'), fresh = process.argv.includes('--fresh');

const gitDir = execFileSync('git', ['rev-parse', '--git-dir'], { encoding: 'utf8' }).trim();
const env = { ...process.env, GIT_INDEX_FILE: path.join(gitDir, 'public-index') };
function git(...args) { return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28, env }); }
function gitIn(input, ...args) { return execFileSync('git', args, { encoding: 'utf8', input, maxBuffer: 1 << 28, env }); }
const auth = () => {
  const t = process.env.GITHUB_TOKEN;
  if (!t) throw new Error('Set GITHUB_TOKEN to a token that can push to ' + PUBLIC);
  return ['-c', 'http.extraheader=AUTHORIZATION: basic ' + Buffer.from('x-access-token:' + t).toString('base64')];
};
const excluded = (p) => EXCLUDE.some((e) => p.startsWith(e));

// 1. The source tree without the excluded folders.
git('read-tree', SOURCE);
const drop = git('ls-files').split('\n').filter((f) => f && excluded(f));
if (drop.length) gitIn(drop.join('\n') + '\n', 'update-index', '--force-remove', '--stdin');
const files = git('ls-files').split('\n').filter(Boolean);

// 2. Pages: drop index entries and links that point at left-out pages.
function transform(file, text) {
  let t = text;
  if (file === 'README.md') {
    for (const s of DROP_README_SECTIONS) t = t.replace(new RegExp('\\n## ' + s + '\\n[\\s\\S]*?(?=\\n## )'), '\n');
  }
  // index rows and list lines that only point at a left-out page
  t = t.split('\n').filter((line) => {
    const m = line.match(/^\|\s*(?:`([^`]+)`|\[[^\]]*\]\(([^)]+)\))\s*\|/);
    if (!m) return true;
    // README rows name a path from the repo root; index rows link relative to their own folder
    const target = m[1] || path.posix.normalize(path.posix.join(path.posix.dirname(file), m[2]));
    return !excluded(target);
  }).join('\n');
  // links into left-out folders become plain text
  t = t.replace(/\[([^\]]*)\]\(([^)\s]+)\)/g, (all, label, href) => {
    if (/^(https?:|mailto:|#)/.test(href)) return all;
    const target = path.posix.normalize(path.posix.join(path.posix.dirname(file), href.split('#')[0]));
    return excluded(target) ? label + ' (not in the public copy)' : all;
  });
  return t;
}
let edited = 0;
const broken = [];
for (const f of files) {
  if (!f.endsWith('.md')) continue;
  const before = git('cat-file', '-p', ':' + f), after = transform(f, before);
  if (after !== before) {
    const sha = gitIn(after, 'hash-object', '-w', '--stdin').trim();
    git('update-index', '--cacheinfo', '100644,' + sha + ',' + f);
    edited++;
  }
  for (const [, href] of after.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^(https?:|mailto:|#)/.test(href)) continue;
    const target = path.posix.normalize(path.posix.join(path.posix.dirname(f), decodeURIComponent(href.split('#')[0])));
    if (target && !files.includes(target) && !files.some((x) => x.startsWith(target.replace(/\/$/, '') + '/'))) broken.push(f + ' -> ' + href);
  }
}
const tree = git('write-tree').trim();
const leaks = files.filter(excluded);
console.log(`source ${git('rev-parse', '--short', SOURCE).trim()}: ${files.length} files public, ${edited} pages edited, left out: ${EXCLUDE.join(' ')}`);
if (leaks.length) throw new Error('left-out files still present: ' + leaks.join(', '));
if (broken.length) console.log('broken links in the public copy:\n  ' + broken.join('\n  '));

// 3. One commit on top of the public main (or a fresh start), then push.
if (!push) { console.log('dry run: nothing pushed (add --push)'); process.exit(0); }
let parent = null;
if (!fresh) {
  try { git(...auth(), 'fetch', '-q', PUBLIC, '+main:refs/public/main'); parent = git('rev-parse', 'refs/public/main').trim(); } catch { parent = null; }
  if (parent && git('rev-parse', parent + '^{tree}').trim() === tree) { console.log('public copy already up to date'); process.exit(0); }
}
const src = git('log', '-1', '--format=%h %ad', '--date=short', SOURCE).trim();
const cenv = { ...env, GIT_AUTHOR_NAME: 'SmokinGames Dev', GIT_AUTHOR_EMAIL: 'dev@local', GIT_COMMITTER_NAME: 'SmokinGames Dev', GIT_COMMITTER_EMAIL: 'dev@local' };
const commit = execFileSync('git', ['commit-tree', tree, ...(parent ? ['-p', parent] : []), '-m', 'Public copy of the knowledge base (source ' + src + ')'], { encoding: 'utf8', env: cenv }).trim();
git(...auth(), 'push', '-q', ...(fresh ? ['--force'] : []), PUBLIC, commit + ':refs/heads/main');
if (fresh) {
  for (const line of git(...auth(), 'ls-remote', '--heads', PUBLIC).split('\n').filter(Boolean)) {
    const ref = line.split('\t')[1];
    if (ref !== 'refs/heads/main') git(...auth(), 'push', '-q', PUBLIC, ':' + ref);
  }
}
git('update-ref', 'refs/public/main', commit);
console.log('published ' + commit.slice(0, 7) + ' to ' + PUBLIC);
