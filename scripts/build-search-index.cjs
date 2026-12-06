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
  ['apply.html', '参加申込'],
  ['support.html', '支援者'],
  ['profile.html', '主催者プロフィール'],
  ['contact.html', 'お問い合わせ'],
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

const entries = [];
for (const [file, pageTitle] of PAGES) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const mainMatch = html.match(/<main[\s\S]*?<\/main>/i);
  if (!mainMatch) continue;
  let main = mainMatch[0];
  main = main.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ');
  // Split on h2/h3 headings, keeping the heading tag for id + title.
  const parts = main.split(/(<h[23][^>]*>[\s\S]*?<\/h[23]>)/gi);
  let current = { title: pageTitle, anchor: '', text: '' };
  const flush = () => {
    const text = stripTags(current.text);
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

fs.writeFileSync(
  path.join(root, 'assets', 'search-index.json'),
  JSON.stringify({ generated: 'scripts/build-search-index.cjs', entries }, null, 1) + '\n'
);
console.log('entries:', entries.length);
