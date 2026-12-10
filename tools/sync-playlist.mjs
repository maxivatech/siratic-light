#!/usr/bin/env node
// Weekly playlist sync for Siratic: Follow the Light.
// Reads the public Siratic YouTube playlist feed and adds any new episode to the EPISODES list in index.html
// as a DRAFT (published:false). Nothing reaches children until the owner reviews the pull request and sets
// published:true. No API key, no tracking: it only reads the public RSS feed.
//
// Usage: node tools/sync-playlist.mjs            (fetches the live feed)
//        FEED_FILE=tools/fixtures/feed.xml node tools/sync-playlist.mjs   (offline test)
// Writes a summary for the pull request body to sync-summary.md when something changed.
import { readFileSync, writeFileSync } from 'node:fs';

const PLAYLIST = 'PLVh-SqoUEBtw';
const FEED = `https://www.youtube.com/feeds/videos.xml?playlist_id=${PLAYLIST}`;
const INDEX = process.env.INDEX_FILE || 'index.html';
const COLORS = ['#ffc94a', '#ff9db0', '#72f0ff', '#a8e06a', '#c6a4ff', '#ffad66'];
// Words that must never appear on a menu or button (the world list shows the hook).
const SACRED = /\b(Prophet|Imam|Allah|God|Muhammad|Ali|Husayn|Hussain|Hasan|Fatima|Zahra|Mahdi|Bismillah|pbuh|peace be upon)\b/i;

const decode = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'");

export function parseFeed(xml) {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(m => {
    const e = m[1];
    const id = (e.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1];
    const title = decode((e.match(/<title>([^<]*)<\/title>/) || [])[1] || '').trim();
    const published = (e.match(/<published>([^<]+)<\/published>/) || [])[1] || '';
    return { id, title, published };
  }).filter(v => v.id);
}

// "Hook | Story title | Siratic (Ep. N)"
export function parseTitle(t) {
  const m = t.match(/^(.*?)\s*\|\s*(.*?)\s*\|\s*Siratic\s*\(Ep\.?\s*(\d+)\)\s*$/i);
  if (!m) return null;
  return { hook: m[1].trim(), title: m[2].trim(), ep: +m[3] };
}

export function sync(html, videos) {
  const a = html.indexOf('/*EPISODES-BEGIN*/'), b = html.indexOf('/*EPISODES-END*/');
  if (a < 0 || b < 0) throw new Error('EPISODES markers not found in index.html');
  let block = html.slice(a, b);
  const haveIds = new Set([...block.matchAll(/yt:'([^']+)'/g)].map(m => m[1]));
  const haveEps = new Set([...block.matchAll(/\{ep:(\d+),/g)].map(m => +m[1]));
  const added = [], skipped = [];
  for (const v of videos.slice().reverse()) {
    if (haveIds.has(v.id)) continue;
    const p = parseTitle(v.title);
    if (!p) { skipped.push(`${v.id}: title not in "Hook | Title | Siratic (Ep. N)" form: ${v.title}`); continue; }
    if (haveEps.has(p.ep)) { skipped.push(`${v.id}: episode ${p.ep} is already listed with another video; check by hand`); continue; }
    if (p.ep < 1 || p.ep > 125) { skipped.push(`${v.id}: episode number ${p.ep} is outside the book's 125 stories`); continue; }
    const q = s => JSON.stringify(s);
    const line = `  {ep:${p.ep},hook:${q(p.hook)},title:${q(p.title)},yt:${q(v.id)},published:false,color:${q(COLORS[(p.ep - 1) % COLORS.length])}},\n`;
    block = block.replace(/\];\s*$/, m => line + m);
    haveIds.add(v.id); haveEps.add(p.ep);
    added.push({ ...p, id: v.id, published: v.published, warn: SACRED.test(p.hook) });
  }
  return { html: html.slice(0, a) + block + html.slice(b), added, skipped };
}

async function main() {
  const xml = process.env.FEED_FILE ? readFileSync(process.env.FEED_FILE, 'utf8')
    : await (await fetch(FEED, { headers: { 'user-agent': 'siratic-light-sync' } })).text();
  const videos = parseFeed(xml);
  if (!videos.length) throw new Error('The feed had no videos');
  const html = readFileSync(INDEX, 'utf8');
  const r = sync(html, videos);
  for (const s of r.skipped) console.log('skipped:', s);
  if (!r.added.length) { console.log(`No new episodes (${videos.length} videos in the feed).`); return; }
  writeFileSync(INDEX, r.html);
  const lines = r.added.map(e => `- Episode ${e.ep}: **${e.hook}** · ${e.title} ([video](https://www.youtube.com/watch?v=${e.id}), published ${e.published.slice(0, 10)})` +
    (e.warn ? `\n  - ⚠️ The hook contains a sacred name. The hook is shown on a menu button, so change it before publishing.` : ''));
  writeFileSync('sync-summary.md', `New Siratic episodes found in the playlist. They were added as drafts (\`published:false\`), so children do not see them yet.\n\n${lines.join('\n')}\n\n` +
    `**To publish:** check the hook and title, draft the questions, lesson and virtue from the book text for owner approval, then set \`published:true\`.\n` +
    (r.skipped.length ? `\nSkipped:\n${r.skipped.map(s => '- ' + s).join('\n')}\n` : ''));
  console.log(`Added ${r.added.length} draft episode(s): ${r.added.map(e => e.ep).join(', ')}`);
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch(e => { console.error(e.message); process.exit(1); });
