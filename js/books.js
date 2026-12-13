// Books sold through Amazon (print + Audible). Covers are in books/<k>.jpg. The bestsellers come from Apple Books' US top-paid chart (Dec 13, 2026).
const q = (s) => encodeURIComponent(s).replace(/%20/g, '+');
const B = (k, title, author, genre, extra = {}) => ({
  k, title, author, genre,
  url: `https://www.amazon.com/s?k=${q(title + ' ' + author)}&i=stripbooks`,
  audible: `https://www.amazon.com/s?k=${q(title + ' ' + author)}&i=audible`, ...extra
});
export const FEATURED = 'britney';
export const BOOKS = [
  B('britney', 'The Woman in Me', 'Britney Spears', 'Memoir', { url: 'https://www.amazon.com/dp/1668009048', bullets: ["Britney Spears's memoir", 'Hardcover, paperback & Kindle', 'Audiobook on Audible'] }),
  B('sunrise', 'Sunrise on the Reaping', 'Suzanne Collins', 'Young Adult'),
  B('calamity', 'The Calamity Club', 'Kathryn Stockett', 'Fiction'),
  B('runrose', 'Run, Rose, Run', 'James Patterson & Dolly Parton', 'Thriller'),
  B('everyfuture', "In Every Future, It's Us", 'Katie Naymon', 'Romance'),
  B('frenchillusion', 'The French Illusion', 'John Grisham', 'Thriller'),
  B('murdertrial', 'The Murder Trial', 'James Patterson & Nancy Allen', 'Thriller'),
  B('madmabel', 'Mad Mabel', 'Sally Hepworth', 'Fiction'),
  B('theogolden', 'Theo of Golden', 'Allen Levi', 'Fiction'),
  B('allin', 'All In', 'David Baldacci', 'Thriller'),
  B('whistler', 'Whistler', 'Ann Patchett', 'Literary Fiction'),
  B('splinteredharmony', 'A Court of Splintered Harmony', 'Sarah J. Maas', 'Fantasy Romance'),
  B('gladmom', "I'm Glad My Mom Died", 'Jennette McCurdy', 'Memoir'),
  B('outofsync', 'Out of Sync', 'Lance Bass', 'Memoir', { news: true, bullets: ["Lance Bass's *NSYNC memoir", 'Hardcover, paperback & Kindle', 'Audiobook on Audible'] }),
  B('trueyou', 'True You', 'Janet Jackson', 'Memoir', { news: true, bullets: ["Janet Jackson's memoir", 'Hardcover, paperback & Kindle', 'Audiobook on Audible'] }),
  B('moonwalk', 'Moonwalk', 'Michael Jackson', 'Memoir', { news: true, bullets: ["Michael Jackson's autobiography", 'Hardcover, paperback & Kindle', 'Audiobook on Audible'] }),
];
