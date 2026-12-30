/* Builds assets/search-index.json from the canonical pages' <main>
   content, split into heading-delimited entries for site search.
   Run after editing page copy: node scripts/build-search-index.cjs */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const PAGES = [
  ['index.html', 'トップ'],
  ['concept.html', '世界観'],
  ['gallery.html', 'Artistと作品'],
  ['exhibitions.html', '展示作品'],
  ['venues.html', '支援会場'],
  ['information.html', '活動記録・今後の予定'],
  ['participate.html', '参加について'],
  ['genre-painting.html', '絵画の展示案内'],
  ['genre-photo.html', '写真作品の展示'],
  ['genre-video.html', '映像の展示案内'],
  ['genre-object.html', '立体・設置の展示案内'],
  ['genre-other.html', 'その他の展示案内'],
  ['apply.html', '参加申込'],
  ['support.html', '支援者'],
  ['profile.html', '主催者プロフィール'],
  ['contact.html', 'お問い合わせ'],
  ['party.html', '交流パーティー'],
];

function stripTags(html) {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

/* Remove elements that must not be indexed: hidden state blocks
   (form confirm / complete), aria-hidden decorations (scroll guide,
   honeypot), noscript notes, and live-status placeholders whose
   static fallback text does not reflect the real state. */
function stripExcluded(html) {
  let out = html.replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ');
  const openRe = /<([a-z][a-z0-9]*)\b[^>]*?(?:\shidden(?=[\s=>])|aria-hidden="true"|data-recruitment-status|data-[a-z-]+-notice)[^>]*>/gi;
  let match;
  while ((match = openRe.exec(out)) !== null) {
    const tag = match[1].toLowerCase();
    const tagRe = new RegExp('<\\/?' + tag + '\\b[^>]*>', 'gi');
    tagRe.lastIndex = match.index;
    let depth = 0;
    let end = -1;
    let t;
    while ((t = tagRe.exec(out)) !== null) {
      if (t[0].startsWith('</')) {
        depth -= 1;
        if (depth === 0) { end = tagRe.lastIndex; break; }
      } else if (!t[0].endsWith('/>')) {
        depth += 1;
      }
    }
    if (end === -1) break;
    out = out.slice(0, match.index) + ' ' + out.slice(end);
    openRe.lastIndex = match.index;
  }
  return out;
}

const entries = [];
for (const [file, pageTitle] of PAGES) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const mainMatch = html.match(/<main[\s\S]*?<\/main>/i);
  if (!mainMatch) continue;
  let main = mainMatch[0];
  main = main.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ');
  main = stripExcluded(main);
  // Split on h2/h3 headings, keeping the heading tag for id + title.
  const parts = main.split(/(<h[23][^>]*>[\s\S]*?<\/h[23]>)/gi);
  let current = { title: pageTitle, anchor: '', text: '' };
  let flushed = 0;
  const flush = () => {
    const text = stripTags(current.text);
    flushed += 1;
    // The chunk before the first heading is the page hero (title and
    // subtitle only); skip it when it carries no sentence of content.
    if (flushed === 1 && !current.anchor && text.length < 60 && !text.includes('。')) return;
    // A heading with only a stub of text (e.g. a status word) is not a
    // useful search result; leave it out.
    if (text.length < 5) return;
    if (text) {
      entries.push({
        page: file,
        pageTitle,
        title: current.title,
        anchor: current.anchor,
        text: text.slice(0, 1500),
      });
    }
  };
  for (const part of parts) {
    const heading = part.match(/^<h[23][^>]*?(?:\sid="([^"]+)")?[^>]*>([\s\S]*?)<\/h[23]>$/i);
    if (heading) {
      flush();
      current = { title: stripTags(heading[2]) || pageTitle, anchor: heading[1] || '', text: '' };
    } else {
      current.text += ' ' + part;
    }
  }
  flush();
}

/* The application form sits inside a container that starts hidden
   (it is revealed by JS during the recruitment window), so the main
   pass above skips it entirely. Its group headings carry real public
   information in their hint paragraphs (party details, delivery,
   publication), so index those hints per group. Groups without hints
   have no content to search and stay out. */
{
  const html = fs.readFileSync(path.join(root, 'apply.html'), 'utf8');
  const groupRe = /<h3 class="application-group-title" id="([^"]+)">([^<]+)<\/h3>([\s\S]*?)(?=<h3 class="application-group-title"|<\/form>)/g;
  let gm;
  while ((gm = groupRe.exec(html)) !== null) {
    const hints = [...gm[3].matchAll(/<p class="application-hint">([\s\S]*?)<\/p>/g)]
      .map((m) => stripTags(m[1]))
      .filter(Boolean);
    const text = hints.join(' ');
    if (text.length >= 20) {
      entries.push({
        page: 'apply.html',
        pageTitle: '参加申込',
        title: stripTags(gm[2]),
        anchor: gm[1],
        text: text.slice(0, 1500),
      });
    }
  }
}

fs.writeFileSync(
  path.join(root, 'assets', 'search-index.json'),
  JSON.stringify({ generated: 'scripts/build-search-index.cjs', entries }, null, 1) + '\n'
);
console.log('entries:', entries.length);
