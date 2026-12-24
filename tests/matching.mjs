import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {createHmac,randomUUID} from 'node:crypto';
import {onRequest as profile} from '../functions/api/profile/[[path]].js';
import {onRequest as submissions} from '../functions/api/games-submit/[[path]].js';
import {onRequest as admin} from '../functions/api/admin/[[path]].js';
import {onRequestGet as games} from '../functions/api/games.js';
import {onRequestGet as partners} from '../functions/api/partners.js';
import {TERMS_VERSION} from '../functions/lib/terms.js';
import {validFunding,validMatching} from '../functions/lib/matching.js';
const {Miniflare,convertV4MiniflareOptions}=createRequire(import.meta.url)('miniflare');
const funding={mode:'range',currency:'USD',min:12345,max:234567,types:['mg','investment']};
test('strict USD amount, mode, territory and type validation',()=>{
  assert.ok(validFunding(funding));
  assert.ok(validFunding({...funding,min:funding.max}));
  for (const invalid of [{currency:'CNY'},{min:-1},{min:null},{max:'1e6'},{max:100},{min:0,max:0},{min:1.5},{mode:'none'},{types:['invalid']}])
    assert.equal(validFunding({...funding,...invalid}),false);
  assert.equal(validMatching('developer',{funding,team:'solo',country:'CN',portfolio:'https://example.com'}),true);
  assert.equal(validMatching('game',{funding,available:['Global','China']}),false);
  assert.equal(validMatching('game',{funding,release:'2026-13'}),false);
});

test('D1 matching data remains private and editable for each owner, admin and game',async()=>{
  const mf=new Miniflare(convertV4MiniflareOptions({name:'matching-test',modules:true,script:'export default {fetch(){return new Response("test")}}',d1Databases:{DB:'matching'},compatibilityDate:'2026-10-08'}));
  try{
    const DB=await mf.getD1Database('DB');
    await DB.exec(await readFile(new URL('./fixtures/schema.sql',import.meta.url),'utf8'));
    await DB.exec("INSERT INTO accounts(id,email,role,status) VALUES(1,'dev@example.com','developer','verified'),(2,'partner@example.com','partner','verified'),(3,'another@example.com','developer','verified');");
    const emails=['admin@example.com','dev@example.com','partner@example.com','another@example.com'];
    const env={DB,R2:{},SESSION_SECRET:'test',ADMIN_EMAILS:emails[0]};
    const call=async(handler,aid,path,data)=>{
      const body=Buffer.from(JSON.stringify({aid,email:emails[aid],exp:Date.now()+60000})).toString('base64url');
      const cookie='sry_session='+body+'.'+createHmac('sha256','test').update(body).digest('hex');
      const res=await handler({env,params:{path:[path.split('?')[0]]},request:new Request('https://example.com/'+path,{method:data?'POST':'GET',headers:{cookie,'content-type':'application/json'},body:JSON.stringify(data)})});
      return res.json();
    };
    const dev={studio_name:'Studio',contact_email:emails[1],matching:{funding,team:'solo',country:'CN'}};
    const partner={name_en:'Publisher',logo:'/logo.png',kinds:['publishing'],region:'KR',intro:'Studio',markets:['Global'],contact_email:emails[2],proof_type:'steamworks',proof_image:'/proof.png',terms_version:TERMS_VERSION.partner,matching:{funding,regions:['Japan'],platforms:['PC'],ideal:'private brief'}};
    const game={t_en:'Adventure',full_source:'Seeking an experienced publisher.',studio_name:'Studio',stage:'Demo',genres:['Puzzle'],platforms:['PC'],region:'Global',needs:['Seeking Publisher'],cover:'/cover.png',screenshots:['/shot.png'],terms_version:TERMS_VERSION.developer,submission_key:randomUUID(),matching:{funding,available:['Korea'],purpose:'private brief',demo:'request'}};
    assert.equal((await call(profile,1,'save',dev)).ok,true);
    assert.deepEqual((await call(profile,1,'me')).profile.matching,dev.matching);
    assert.equal((await call(profile,2,'save',partner)).ok,true);
    assert.equal((await call(profile,2,'save',{...partner,matching:{funding:{...funding,max:-1}}})).error,'invalid_matching');
    assert.ok((await call(profile,2,'prefs',{budget:'legacy note'})).ok);
    const revised={...funding,min:0};
    assert.ok((await call(profile,2,'prefs',{funding:revised,genres:['Puzzle']})).ok);
    assert.equal((await call(profile,2,'me')).profile.pref_budget,'legacy note');
    assert.deepEqual((await call(profile,2,'me')).profile.matching,{...partner.matching,funding:revised});
    assert.deepEqual((await call(admin,0,'partners?status=verified')).rows[0].matching.funding,revised);
    const created=await call(submissions,1,'create',game);
    assert.ok(created.id,JSON.stringify(created));
    assert.equal((await call(submissions,1,'create',game)).replayed,true);
    assert.equal((await call(submissions,1,'create',{...game,matching:{funding:revised}})).error,'submission_key_conflict');
    assert.deepEqual((await call(submissions,1,'mine')).rows[0].matching,game.matching);
    const change={game_id:created.id,matching:{...game.matching,funding:revised}};
    assert.equal((await call(submissions,3,'matching',change)).error,'not_found');
    assert.deepEqual((await call(submissions,3,'mine')).rows,[]);
    await DB.exec("UPDATE accounts SET status='suspended' WHERE id IN (1,2);");
    assert.equal((await call(submissions,1,'matching',change)).error,'account_suspended');
    assert.equal((await call(profile,1,'save',dev)).error,'account_suspended');
    assert.equal((await call(profile,2,'prefs',{funding})).error,'verification_required');
    await DB.exec("UPDATE accounts SET status='verified' WHERE id IN (1,2);");
    assert.equal((await call(submissions,2,'matching',change)).error,'developer_only');
    assert.ok((await call(submissions,1,'matching',change)).ok);
    const detail=await call(admin,0,'game?id='+created.id);
    assert.deepEqual(detail.row.matching,change.matching);
    assert.deepEqual(detail.row.studio_matching,dev.matching);
    // Idempotent provisioning must also preserve the data created on first use.
    const sql=await readFile(new URL('../migrations/20261214_matching.sql',import.meta.url),'utf8');
    for(const statement of sql.split(';'))if(statement.trim())await DB.prepare(statement).run();
    assert.deepEqual((await call(submissions,1,'mine')).rows[0].matching,change.matching);
    await DB.exec("UPDATE games SET status='approved',visible=1;");
    for(const handler of [games,partners]){
      const response=await handler({env});
      const data=await response.json();
      assert.equal(data.length,1);
      assert.doesNotMatch(JSON.stringify(data),/private brief|234567|matching|funding/);
    }
    await DB.exec("UPDATE games SET status='merged';");
    assert.equal((await call(submissions,1,'matching',change)).error,'not_found');
    const publicDetail=async()=> (await call(partners,1,'partners?id=2'))[0];
    assert.deepEqual((await publicDetail()).topics,{});
    const work={title:'Test',url:'https://store.steampowered.com/app/123/'};
    const entry={...partner,works:[work],genres:['Puzzle'],matching:{...partner.matching,services:['funding','marketing']}};
    for(const works of [[work,work],[{...work,url:'javascript:alert(1)'}],[{...work,url:'https://store.steampowered.com/'}],[{...work,title:''}]]){
      assert.equal((await call(profile,2,'save',{...entry,works})).error,'invalid_works');
    }
    assert.ok((await call(profile,2,'save',entry)).ok);
    assert.deepEqual((await publicDetail()).topics,{});
    assert.equal((await publicDetail()).works[0].title,'Test');
    assert.ok((await call(profile,2,'save',{...entry,share_topics:true})).ok);
    const published=await publicDetail();
    assert.deepEqual(published.topics,{platforms:['PC'],regions:['Japan'],stages:[],services:['marketing'],genres:['Puzzle']});
    assert.doesNotMatch(JSON.stringify(published),/private brief|234567|matching|funding|proof|@example/);
    assert.deepEqual((await call(profile,2,'me')).profile.works,[work]);
    assert.equal((await call(admin,0,'partners?status=verified')).rows[0].share_topics,true);
    assert.ok((await call(profile,2,'save',{...entry,works:[],share_topics:false})).ok);
    assert.deepEqual((await publicDetail()).topics,{});
    assert.deepEqual((await publicDetail()).works,[]);
    await DB.exec("DELETE FROM games; DELETE FROM partner_profiles;");
    for(const table of ['game_matching','partner_matching','partner_showcases'])assert.equal((await DB.prepare('SELECT count(*) AS n FROM '+table).first()).n,0);
  } finally {await mf.dispose();}
});
