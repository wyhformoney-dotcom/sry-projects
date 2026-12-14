import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { onRequestGet as games } from '../functions/api/games.js';
import { onRequestGet as partners } from '../functions/api/partners.js';
import { MAX_UPLOAD, readSteamImage, displayImage } from '../functions/lib/images.js';

test('cards, pagination, detail visibility and original image paths', async t => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(readFileSync(new URL('./fixtures/schema.sql', import.meta.url), 'utf8'));
  db.exec(`
    WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i+1 FROM n WHERE i<501)
    INSERT INTO games(id,slug,t_en) SELECT i,'project-'||i,'Project '||i FROM n;
    UPDATE games SET full_en='Full English description',cover='images/games/monopoly_empires/cover.png',
      screenshots='["/images/games/kings-chess/screenshot-3.png","/unchanged.png"]' WHERE id=1;
    INSERT INTO games(id,t_en,visible) VALUES(502,'Hidden',0);
    INSERT INTO accounts(email,role,status) VALUES('a@example.com','partner','verified'),('b@example.com','partner','pending');
    INSERT INTO partner_profiles(account_id,name_en) VALUES(1,'Visible'),(2,'Private');
  `);
  const DB = {prepare: sql => ({bind: (...args) => ({all: () => ({results:db.prepare(sql).all(...args)})})})};
  const get = (api,query) => api({env:{DB},request:new Request('https://example.com/?'+query)});
  const first = await get(games,'view=cards');
  assert.equal(first.headers.get('X-Next-Offset'),'500');
  const cards = await first.json();
  assert.equal(cards.length,500);
  assert.ok(!('full_en' in cards[0]) && !('screenshots' in cards[0]));
  const next = await get(games,'view=cards&offset=500');
  assert.equal(next.headers.get('X-Next-Offset'),null);
  assert.deepEqual((await next.json()).map(g=>g.id),[1]);
  for (const key of ['1','Project-1']) {
    const items = await (await get(games,'id='+key)).json();
    assert.equal(items.length,1);
    assert.equal(items[0].full_en,'Full English description');
    assert.equal(items[0].cover,'/images/games/monopoly_empires/cover.webp');
    assert.deepEqual(items[0].screenshots,['/images/games/kings-chess/screenshot-3.webp','/unchanged.png']);
  }
  assert.deepEqual(await (await get(games,'id=502')).json(),[]);
  assert.deepEqual(await (await get(partners,'id=2')).json(),[]);
  assert.equal((await (await get(partners,'id=1')).json())[0].name_en,'Visible');
});

test('Steam imports enforce size on actual bytes even without a length header', async () => {
  const headers = {'Content-Type':'image/webp'};
  const image = size => new Response(new Uint8Array(size),{headers});
  assert.equal((await readSteamImage(image(MAX_UPLOAD))).bytes.byteLength,MAX_UPLOAD);
  assert.equal(await readSteamImage(image(MAX_UPLOAD+1)),null);
  assert.equal(await readSteamImage(new Response('not an image')),null);
});

test('retired PNGs have direct WebP replacements and old links still resolve',()=>{
  const redirects=readFileSync(new URL('../_redirects',import.meta.url),'utf8').trim().split('\n');
  for(const name of ['monopoly_empires/cover',...[2,3,4].map(i=>'kings-chess/screenshot-'+i)]){
    const old='/images/games/'+name+'.png',webp='/images/games/'+name+'.webp';
    assert.ok(redirects.includes(old+' '+webp+' 301'));
    assert.equal(displayImage(old),webp);
    assert.equal(displayImage(old.slice(1)+'?v=1'),webp+'?v=1');
    const bytes=readFileSync(new URL('..'+webp,import.meta.url));
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
    assert.ok(bytes.length<MAX_UPLOAD);
  }
});
