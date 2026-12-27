// Run from the client folder:  node get-images.mjs
import { mkdir, writeFile, access } from 'node:fs/promises';

// Menu item -> Wikipedia article ("search:" looks up Wikimedia Commons instead)
const ITEMS = {
  'Cappuccino':'Cappuccino', 'Espresso':'Espresso', 'Cold Coffee':'Iced coffee', 'Hot Chocolate':'Hot chocolate',
  'Margherita Pizza':'Pizza Margherita', 'Farmhouse Pizza':'Pizza', 'Chicken Pizza':'search:chicken pizza',
  'Classic Veg Burger':'Veggie burger', 'Chicken Burger':'Chicken sandwich', 'Grilled Sandwich':'Cheese sandwich',
  'White Sauce Pasta':'Carbonara', 'Red Sauce Pasta':'Arrabbiata sauce', 'Chicken Alfredo Pasta':'Fettuccine Alfredo',
  'French Fries':'French fries', 'Chicken Nuggets':'Chicken nugget', 'Paneer Tikka':'Paneer tikka', 'Garlic Bread':'Garlic bread',
  'Veg Fried Rice':'Fried rice', 'Chicken Biryani':'Biryani', 'Butter Chicken':'Butter chicken', 'Paneer Butter Masala':'Shahi paneer',
  'Chocolate Brownie':'Chocolate brownie', 'Cheesecake':'Cheesecake', 'Chocolate Lava Cake':'Molten chocolate cake', 'Ice Cream':'Ice cream',
  'Chocolate Shake':'Milkshake', 'Oreo Shake':'search:milkshake', 'Virgin Mojito':'Mojito', 'Blue Lagoon':'Blue Lagoon (cocktail)',
  'hero':'Coffeehouse',
};

const headers = { 'User-Agent': 'TitoCafeStudentProject/1.0' };
const wait = ms => new Promise(r => setTimeout(r, ms));
async function get(url) {
  for (let tries = 0; tries < 4; tries++) {
    const res = await fetch(url, { headers });
    if (res.ok) return res;
    if (res.status !== 429) throw new Error(`HTTP ${res.status}`);
    await wait(30000);
  }
  throw new Error('Too many requests, run again later');
}
async function find(source) {
  const search = source.startsWith('search:');
  const base = search ? 'https://commons.wikimedia.org/w/api.php' : 'https://en.wikipedia.org/w/api.php';
  const query = new URLSearchParams({ action: 'query', format: 'json', ...(search
    ? { generator: 'search', gsrsearch: `${source.slice(7)} filetype:bitmap`, gsrnamespace: '6', gsrlimit: '1', prop: 'imageinfo', iiprop: 'url', iiurlwidth: '960' }
    : { titles: source, redirects: '1', prop: 'pageimages', piprop: 'thumbnail|name', pithumbsize: '960' }) });
  const data = await (await get(`${base}?${query}`)).json();
  const page = Object.values(data.query?.pages ?? {})[0];
  const url = search ? page?.imageinfo?.[0]?.thumburl : page?.thumbnail?.source;
  if (!url) throw new Error('No photo found');
  const file = search ? page.title : `File:${page.pageimage}`;
  return { url, credit: `https://commons.wikimedia.org/wiki/${encodeURIComponent(file)}` };
}

await mkdir('public/images', { recursive: true });
const credits = [];
for (const [name, source] of Object.entries(ITEMS)) {
  const path = `public/images/${name.toLowerCase().replaceAll(' ', '-')}.jpg`;
  if (await access(path).then(() => true, () => false)) { console.log(`Kept     ${name}`); continue; }
  try {
    const { url, credit } = await find(source);
    await writeFile(path, Buffer.from(await (await get(url)).arrayBuffer()));
    credits.push(`${name}: ${credit}`);
    console.log(`Saved    ${name}`);
  } catch (e) { console.log(`FAILED   ${name}: ${e.message}`); }
  await wait(5000);
}
if (credits.length) await writeFile('public/images/credits.txt', credits.join('\n') + '\n', { flag: 'a' });
