// Headlines for the 3D news tour (news.html), edited on news-admin.html.
// Newest wins between: what the admin page saved in this browser (IndexedDB), a headlines.js file next to news.html (window.NEWS), and the samples below.
export const SPOTS = [
  { id: 'flyby', label: '1 · Opening fly-by over the mountains and town' },
  { id: 'paper', label: '2 · Flies out of the newspaper in the 2D Café' },
  { id: 'stage', label: '3 · Biscuit tells it on the comedy stage (off; open news.html?stage to show it)' },
  { id: 'park', label: '4 · Jumbotron in the park' },
  { id: 'bike', label: '5 · Newsboy on the delivery bike' },
];

export const SAMPLES = [
  { spot: 'flyby', title: "Inside the Kardashian-Jenner family's lavish annual Christmas bash: toy station, Starbucks café and more", summary: 'Page Six takes you inside the family holiday party.', photo: 'news/kardashian.jpg', credit: 'Page Six' },
  { spot: 'paper', title: 'Kiefer Sutherland will not face felony charges in alleged assault of rideshare driver, DA says', summary: 'The district attorney announced the decision this week.', photo: 'news/kiefer.jpg', credit: 'NBC News' },
  { spot: 'paper', title: "Tina Fey name-dropped the worst 'SNL' host she worked with", summary: "The comedian looked back on her years at 'Saturday Night Live'.", photo: 'news/tina.jpg', credit: 'Yahoo' },
  { spot: 'paper', title: 'The touching way Kourtney Kardashian paid tribute to late grandma MJ during the holidays', summary: "A Christmas stocking kept her grandmother's memory close.", photo: 'news/kourtney.jpg', credit: 'Page Six' },
  { spot: 'park', title: 'Millie Bobby Brown shares first Christmas family video after adopting son', summary: 'The actress posted a holiday video with her growing family.', photo: 'news/millie.jpg', credit: 'USA Today' },
  { spot: 'bike', title: 'Actress Hilary Swank gives birth to her third child at age 52', summary: 'The two-time Oscar winner welcomed another baby.', photo: 'news/hilary.jpg', credit: 'CBS News' },
].map((h, i) => ({ id: 's' + i, sample: false, quip: '', photo: '', video: '', ...h }));

const DB = 'waveshops-news', STORE = 'cfg', KEY = 'headlines';
const db = () => new Promise((res, rej) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const tx = (mode, fn) => db().then((d) => new Promise((res, rej) => { const t = d.transaction(STORE, mode), q = fn(t.objectStore(STORE)); t.oncomplete = () => res(q?.result); t.onerror = () => rej(t.error); }));

export const readSaved = () => tx('readonly', (s) => s.get(KEY)).catch(() => null);
export const saveNews = (headlines) => tx('readwrite', (s) => s.put({ saved: Date.now(), headlines }, KEY));
export const clearSaved = () => tx('readwrite', (s) => s.delete(KEY)).catch(() => {});

export async function loadNews() {
  const saved = await readSaved(), file = window.NEWS && Array.isArray(window.NEWS.headlines) ? window.NEWS : null;
  const pick = [saved && { ...saved, source: 'admin' }, file && { ...file, source: 'file' }].filter(Boolean).sort((a, b) => (b.saved || 0) - (a.saved || 0))[0];
  return pick ? { headlines: pick.headlines, source: pick.source } : { headlines: SAMPLES, source: 'sample' };
}

// headlines.js text for the "Download" button; news.html loads it with a plain <script> tag, which also works when opened from disk.
export const toFile = (headlines) => `// Headlines for news.html. Made on news-admin.html. Keep this file next to news.html.\nwindow.NEWS = ${JSON.stringify({ saved: Date.now(), headlines }, null, 1)};\n`;
export const fromFile = (text) => { const j = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)); return Array.isArray(j) ? j : j.headlines; };
