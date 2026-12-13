const q = (s) => encodeURIComponent(s).replace(/%20/g, '+');
export const MUSIC_UNLIMITED = 'https://www.amazon.com/music/unlimited';
const A = (k, title, artist, year) => ({ k, title, artist, year, url: `https://www.amazon.com/s?k=${q(artist + ' ' + title)}&i=popular` });
export const MUSIC = [
  A('britney1999', '...Baby One More Time', 'Britney Spears', 1999),
  A('britneysingles', 'The Singles Collection', 'Britney Spears', 2009),
  A('jtjustified', 'Justified', 'Justin Timberlake', 2002),
  A('jtfuturesex', 'FutureSex/LoveSounds', 'Justin Timberlake', 2006),
  A('jteverything', 'Everything I Thought It Was', 'Justin Timberlake', 2024),
  A('nsyncnostrings', 'No Strings Attached', '*NSYNC', 2000),
  A('janetcontrol', 'Control', 'Janet Jackson', 1986),
  A('janetrhythm', 'Rhythm Nation 1814', 'Janet Jackson', 1989),
  A('mjoffthewall', 'Off the Wall', 'Michael Jackson', 1979),
  A('mjthriller', 'Thriller', 'Michael Jackson', 1982),
  A('mjbad', 'Bad', 'Michael Jackson', 1987)
];
