// Rooms for celebs/. Order = popularity, Rhode first. l = Amazon product id; without it the link is an Amazon search for the exact product.
const TAG = 'littlewavestu-20';
const r = (id, name, brand, c, wall, ink, p) => ({ id, name, brand, c, wall, ink, p: p.map(([t, k, l]) => ({ t, k, url: (l ? `https://www.amazon.com/dp/${l}?` : `https://www.amazon.com/s?k=${encodeURIComponent(brand + ' ' + t).replace(/%20/g, '+')}&`) + 'tag=' + TAG })) });
export const ROOMS = [
  r('hailey', 'Hailey Bieber', 'Rhode', '#6B3F2A', '#EBCDB0', '#fff', [['Peptide Lip Treatment', 'tube', 'B0C71VW86M'], ['Pocket Blush', 'stick'], ['Barrier Restore Cream', 'jar', 'B0D6JHBCV3'], ['Peptide Lip Tint', 'tube']]),
  r('kylie', 'Kylie Jenner', 'Kylie Cosmetics', '#D81E6B', '#FFB6D0', '#fff', [['Matte Lip Kit', 'lipstick', 'B0CNQ6H1DC'], ['Cosmic Perfume', 'perfume'], ['High Gloss Lip Gloss', 'tube'], ['Kylash Mascara', 'stick']]),
  r('selena', 'Selena Gomez', 'Rare Beauty', '#C8472A', '#FFC4AE', '#fff', [['Soft Pinch Liquid Blush', 'stick'], ['Soft Pinch Tinted Lip Oil', 'tube'], ['Find Comfort Fragrance Mist', 'perfume'], ['Perfect Strokes Mascara', 'stick']]),
  r('rihanna', 'Rihanna', 'Fenty Beauty', '#A80F2B', '#F6A5AB', '#fff', [['Gloss Bomb', 'stick'], ['Hella Thicc Mascara', 'stick'], ['Cheeks Out Cream Blush', 'compact'], ['Invisimatte Setting Powder', 'compact']]),
  r('mrbeast', 'MrBeast', 'Feastables', '#0B5FC4', '#A9D3FF', '#fff', [['Milk Chocolate Bar', 'bar'], ['Milk Chocolate Crunch Bar', 'bar'], ['Beast Games Chocolate Box', 'box'], ['Peanut Butter Chocolate Bar', 'bar']]),
  r('ariana', 'Ariana Grande', 'r.e.m. beauty', '#6C4BD1', '#D6C8FF', '#fff', [['Essential Drip Glossy Balm', 'tube'], ['On Your Collar Plumping Gloss', 'stick'], ['Eclipse Blush & Lip Stick', 'lipstick'], ['Dreamglow Highlight Serum', 'dropper']]),
  r('kourtney', 'Kourtney Kardashian', 'Lemme', '#2F7D1F', '#C6ECAE', '#fff', [['Debloat Gummies', 'jar2', 'B0BHJ55LNQ'], ['Sleep Gummies', 'jar2'], ['Fiber & Probiotic Gummies', 'jar2', 'B0DY2RJS2Q'], ['Grow Soft Chews', 'pouch', 'B0GP95JGSH']]),
  r('millie', 'Millie Bobby Brown', 'Florence by Mills', '#5A2170', '#DDBFEA', '#fff', [['Built to Lash Mascara', 'stick'], ['Be A VIP Velvet Liquid Lipstick', 'lipstick'], ['Happy Days Skincare Set', 'box'], ['Mini & Mighty Essentials Kit', 'palette']]),
  r('dwayne', 'Dwayne Johnson', 'Papatui', '#1F4468', '#B7CFE4', '#fff', [['Body Wash Lush Coconut', 'pump'], ['Face Moisturizer SPF 30', 'tube', 'B0GTBYHQQ2'], ['P-01 Leather & Woods Cologne', 'perfume', 'B0HKV18NW3'], ['Lush Coconut Deodorant', 'deo', 'B0DW2NKHTZ']]),
  r('jessica', 'Jessica Alba', 'Honest', '#087878', '#A9E8E4', '#fff', [['Baby Wipes', 'pack'], ['Shampoo & Body Wash', 'pump'], ['Bathtime Gift Set', 'box'], ['Face & Body Lotion', 'pump']]),
  r('jennifer', 'Jennifer Garner', 'Once Upon a Farm', '#F2B705', '#FFEBA3', '#3A2A00', [['Kids Organic Soft-Baked Bars', 'box'], ['Organic Puffs Variety Pack', 'pouch'], ['Organic Coconut Melts', 'pouch'], ['Power Wheels Bars', 'box']]),
];
