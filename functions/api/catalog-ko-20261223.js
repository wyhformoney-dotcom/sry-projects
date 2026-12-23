// Temporary production data migration. Only the exact pre-reviewed, nonce-bound
// document is authorized. Its contents and nonce are not stored in the repo.
import {matchesContentLanguage, gameNames} from '../lib/content-language.js';

const fields = ['d_ko','full_ko','studio_ko'];
const expectedDigest = 'cb574c0548fd8295363ad67f801bb9b20dc37eec8e6aa98317532cdc9fe0f2d1';
const unavailable = () => new Response(null, {status:404});

export async function onRequestPost({request,env}) {
  if (new URL(request.url).origin !== 'https://srygamehub.com'
      || Date.now() > 1798020507000 || request.headers.get('content-length') !== '384754') return unavailable();
  const bytes = await request.arrayBuffer();
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  if (Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('') !== expectedDigest) return unavailable();
  const {rows} = JSON.parse(new TextDecoder().decode(bytes));
  const groups = new Map();
  for (const row of rows) {
    const keys = fields.filter(k=>Object.hasOwn(row.after,k));
    if (!keys.length || keys.some(k=>!matchesContentLanguage(row.after[k],'ko',gameNames(row.before)))) return unavailable();
    const group = keys.join(',');
    if (!groups.has(group)) groups.set(group,[]);
    groups.get(group).push(row);
  }
  const statements = [];
  for(const [group,items] of groups) {
    const keys = fields.filter(k=>group.split(',').includes(k));
    const check = ['slug','developer','t_en','t_zh','t_ko', ...keys.flatMap(k=>['en','zh','ko'].map(l=>k.slice(0,-2)+l))];
    // Column names are always derived from the fixed allowlist. Match all
    // three languages against the snapshot to skip any concurrent edits.
    const sql = 'UPDATE games SET '+keys.map(k=>k+"=json_extract(p.value,'$.after."+k+"')").join(',')+
      " FROM json_each(?) AS p WHERE games.id=json_extract(p.value,'$.before.id')"+
      " AND games.visible=1 AND games.status='approved' AND "+
      check.map(k=>"COALESCE(games."+k+",'')=json_extract(p.value,'$.before."+k+"')").join(' AND ');
    for(let start=0;start<items.length;start+=10) {
      statements.push(env.DB.prepare(sql).bind(JSON.stringify(items.slice(start,start+10))));
    }
  }
  const results = await env.DB.batch(statements);
  return Response.json({updated:results.reduce((n,r)=>n+r.meta.changes,0)},{headers:{'cache-control':'no-store'}});
}
