import {selection} from './partner-picks.js';

// A public snapshot is written only by an explicit choice on the profile form.
// Never read matching tables on the public route.
export function normalizeWorks(value) {
  if (!Array.isArray(value) || value.length>3) return null;
  const works=[];
  for (const item of value) {
    if (typeof item?.title!=='string' || typeof item.url!=='string') return null;
    const title=item.title.trim();
    if (!title || title.length>100 || item.url.length>400) return null;
    let url;
    try { url=new URL(item.url.trim()); } catch { return null; }
    if (url.protocol!=='https:' || url.username || url.password || !url.hostname.includes('.') || url.href.length>400) return null;
    if (url.hostname==='store.steampowered.com') {
      const app=url.pathname.match(/^\/app\/(\d{1,10})(?:\/|$)/);
      if (!app) return null;
      url=new URL('https://store.steampowered.com/app/'+app[1]+'/');
    }
    if (works.some(w=>w.url===url.href)) return null;
    works.push({title,url:url.href});
  }
  return works;
}

export async function showcases(db,ids) {
  const records=new Map();
  if (!ids.length) return records;
  try {
    const {results}=await db.prepare('SELECT account_id, data FROM partner_showcases WHERE account_id IN (SELECT value FROM json_each(?))')
      .bind(JSON.stringify(ids)).all();
    for (const row of results) records.set(row.account_id,JSON.parse(row.data));
  } catch(e) {
    if (!String(e).includes('no such table: partner_showcases')) throw e;
  }
  return records;
}

export function publicShowcase(id,name,saved) {
  const curated=selection(id,name);
  const defaults=curated?.works||[];
  const works=(saved?.works??defaults).map(work=>{
    const original=defaults.find(w=>w.url===work.url);
    if (original?.title===work.title) return original;
    const app=work.url.match(/^https:\/\/store\.steampowered\.com\/app\/(\d+)\/$/);
    const cover=original?.cover || (app?'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/'+app[1]+'/header.jpg':'');
    return {title:work.title,url:work.url,cover};
  });
  return {works,topics:saved?.topics??curated?.topics??{},collaboration:!!curated?.collaboration};
}

export async function showcaseStatement(db,id,works,share,validated,genres) {
  const topics=share ? {
    platforms:validated.platforms||[],stages:validated.stages||[],regions:validated.regions||[],
    services:(validated.services||[]).filter(v=>v!=='funding'),genres
  } : null;
  await db.prepare(`CREATE TABLE IF NOT EXISTS partner_showcases (
    account_id INTEGER PRIMARY KEY REFERENCES partner_profiles(account_id) ON DELETE CASCADE,
    data TEXT NOT NULL
  )`).run();
  return db.prepare(`INSERT INTO partner_showcases(account_id,data) VALUES (?,?)
    ON CONFLICT(account_id) DO UPDATE SET data=excluded.data`).bind(id,JSON.stringify({works,topics}));
}
