// Optional private matching data. Never join these tables in public catalogs.
const tables = {
  developer: ['studio_matching', 'developer_profiles(account_id)'],
  partner: ['partner_matching', 'partner_profiles(account_id)'],
  game: ['game_matching', 'games(id)']
};
const regions = ['Global','China','Overseas','HK-TW-MO','Japan','Korea','North America','Europe','SEA','Latin America','Other'];
const support = ['publishing','marketing','localization','porting','qa','distribution','production','funding'];
const kinds = ['investment','mg','development','other'];
const modes = ['unspecified','range','negotiable','none'];
const object = x => x && typeof x === 'object' && !Array.isArray(x);
const amount = x => Number.isSafeInteger(x) && x>=0 && x<=999999999999;
const validList = (a, options) => Array.isArray(a) && a.length<=options.length &&
  new Set(a).size===a.length && a.every(x=>options.includes(x));

export function validFunding(f) {
  if (!object(f) || !modes.includes(f.mode) || f.currency!=='USD' ||
      !validList(f.types,kinds) || Object.keys(f).some(k=>!['mode','currency','min','max','types'].includes(k))) return false;
  if (f.mode==='range') return amount(f.min) && amount(f.max) && f.max>0 && f.min<=f.max;
  return f.min===null && f.max===null && (f.mode==='negotiable' || !f.types.length);
}
const territories = v => validList(v,regions) && (!v.includes('Global') || v.length===1);
const text = max => v => typeof v==='string' && v.length<=max;
const schemas = {
  partner: {
    platforms: v=>validList(v,['PC','Console','Mobile']),
    stages: v=>validList(v,['In Development','Demo','Playtest','Early Access','Released']),
    regions: territories,
    services: v=>validList(v,support),
    ideal: text(400)
  },
  developer: {
    country: v=>typeof v==='string' && /^(?:[A-Z]{2})?$/.test(v),
    team: v=>['','solo','2-5','6-15','16+'].includes(v),
    portfolio: v=>text(400)(v) && (!v || /^https?:\/\/\S+$/i.test(v))
  },
  game: {
    release: v=>typeof v==='string' && (!v || /^(?:19|20|21)\d{2}-(?:0[1-9]|1[0-2])$/.test(v)),
    demo: v=>['','available','request','planned','none'].includes(v),
    wishlists: v=>['','under1k','1k-10k','10k-50k','50k-100k','100k+'].includes(v),
    available: territories,
    licensed: text(300),
    purpose: text(300)
  }
};

export function validMatching(role,data) {
  return object(data) && validFunding(data.funding) && Object.keys(data).every(k=>
    k==='funding' || (Object.hasOwn(schemas[role],k) && schemas[role][k](data[k])));
}

// Lazy, additive setup for Pages deployments with an existing D1 binding.
// Reads against a pre-upgrade database never create or mutate anything.
export async function prepareMatching(db, role) {
  const [table,parent]=tables[role];
  await db.prepare(`CREATE TABLE IF NOT EXISTS ${table} (
    id INTEGER PRIMARY KEY REFERENCES ${parent} ON DELETE CASCADE,
    data TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`).run();
}
export async function matchingFor(db, role, ids) {
  const [table]=tables[role];
  const output=new Map();
  if (!ids.length) return output;
  try {
    const {results}=await db.prepare(`SELECT id,data FROM ${table}
      WHERE id IN (SELECT value FROM json_each(?))`).bind(JSON.stringify(ids)).all();
    for (const row of results) output.set(row.id,JSON.parse(row.data));
  } catch(e) {
    if (!String(e).includes('no such table: '+table)) throw e;
  }
  return output;
}

export async function saveProfile(db, statement, role, id, data, fundingOnly=false, extra=[]) {
  if (data===undefined) return extra.length ? db.batch([statement,...extra]) : statement.run();
  await prepareMatching(db,role);
  const [table]=tables[role];
  const update=fundingOnly ? "json_set(data,'$.funding',json_extract(excluded.data,'$.funding'))" : 'excluded.data';
  await db.batch([statement,db.prepare(`INSERT INTO ${table}(id,data) VALUES (?,?)
    ON CONFLICT(id) DO UPDATE SET data=${update},updated_at=CURRENT_TIMESTAMP`).bind(id,JSON.stringify(data)),...extra]);
}
