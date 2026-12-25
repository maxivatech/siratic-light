// Makes the tested preview (next/) the main game: copies it to the root of the site.
// The game's files are the same in both places; only the page title and the "do not list in search" line differ.
// Run from the repository root:  node tools/release.mjs   then commit (pictures need `git add -f`, because *.png is ignored).
import fs from 'fs'; import path from 'path';
const root = path.resolve(new URL('..', import.meta.url).pathname), src = path.join(root, 'next');
const KEEP = new Set(['.git', '.github', '.gitignore', 'CHANGELOG.md', 'CNAME', 'README.md', 'next', 'tests', 'tools', 'node_modules']);
const want = new Set(fs.readdirSync(src));
// take away what is no longer part of the game
for (const name of fs.readdirSync(root)) if (!KEEP.has(name) && !want.has(name)) { fs.rmSync(path.join(root, name), { recursive: true, force: true }); console.log('removed', name); }
let n = 0;
const copy = (from, to) => { const st = fs.statSync(from);
  if (st.isDirectory()) { fs.rmSync(to, { recursive: true, force: true }); fs.mkdirSync(to, { recursive: true }); for (const f of fs.readdirSync(from)) copy(path.join(from, f), path.join(to, f)); }
  else { fs.copyFileSync(from, to); n++; } };
for (const name of want) copy(path.join(src, name), path.join(root, name));
// the main page: its own title, a description, and no "noindex"
const ix = path.join(root, 'index.html'); let html = fs.readFileSync(ix, 'utf8');
const before = html;
html = html.replace('<title>Journey of Light: preview</title>', '<title>Journey of Light</title>')
  .replace(/<meta name="claude:search"[^>]*>\n/, '')
  .replace('<meta name="robots" content="noindex">\n', '<meta name="description" content="Journey of Light: light puzzles and stories for children, for tablets and computers. Puzzles that practise memory, planning and patience.">\n');
if (html === before || /noindex|: preview/.test(html)) { console.error('The page head was not as expected; check next/index.html'); process.exit(1); }
fs.writeFileSync(ix, html);
console.log('copied', n, 'files; version', (html.match(/\?v=(\d+)/) || [])[1]);
