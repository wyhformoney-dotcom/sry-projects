import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createHmac} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {onRequest} from '../functions/api/admin/[[path]].js';
import {onRequestGet} from '../functions/api/partners.js';
import {completePartnerLanguages, partnerKeys} from '../functions/lib/translate.js';
const {Miniflare,convertV4MiniflareOptions}=createRequire(import.meta.url)('miniflare');
const config={TRANSLATION_PROVIDER:'deepseek',TRANSLATION_API_KEY:'test-key'};
const intro={intro_en:'We publish indie games.',intro_zh:'我们发行独立游戏。',intro_ko:'저희는 인디 게임을 퍼블리싱합니다.'};
const names={name_en:'June',name_zh:'六月',name_ko:'준'};
function provider(t,reply) {
  const original=globalThis.fetch;
  return t.mock.method(globalThis,'fetch',async (url,opts)=>{
    if(url!=='https://api.deepseek.com/chat/completions')return original(url,opts);
    const req=JSON.parse(opts.body);
    assert.equal(req.model,'deepseek-chat');
    assert.equal(req.response_format.type,'json_object');
    assert.equal(opts.headers.Authorization,'Bearer test-key');
    const content=reply(JSON.parse(req.messages[1].content));
    return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(content)}}]});
  });
}
test('partner translations preserve correct drafts and reject incomplete or mislabelled provider output',async t=>{
  const calls=[];
  const answer={...intro,...names};
  provider(t,({missing})=>{calls.push(missing);return Object.fromEntries(missing.map(k=>[k,answer[k]]))});
  for (const l of ['en','zh','ko']){
    const res=await completePartnerLanguages(config,{intro:intro['intro_'+l],name_en:'June'});
    assert.equal(res.status,'complete');
    assert.deepEqual({...res.content,name_en:'June'},{...intro,...names});
    assert.ok(!calls.at(-1).includes('intro_'+l));
  }
  const filled={...names,...intro,intro:intro.intro_en,intro_zh:'审核过的中文'};
  assert.deepEqual((await completePartnerLanguages({},filled)).translated_fields,[]);
  assert.equal((await completePartnerLanguages(config,filled,true)).content.intro_zh,intro.intro_zh);
  assert.equal((await completePartnerLanguages(config,{...filled,intro_ko:intro.intro_en})).content.intro_ko,intro.intro_ko);
  for(const invalid of [undefined,'wrong language','가'.repeat(601)]){
    answer.intro_ko=invalid;
    assert.equal((await completePartnerLanguages(config,{...filled,intro_ko:''})).status,'failed');
  }
  assert.equal((await completePartnerLanguages({},names)).status,'empty');
  assert.equal((await completePartnerLanguages({},{intro:intro.intro_zh})).status,'unconfigured');
});

test('admin-only drafts, selective disclosure, explicit save, conflict and public display',async t=>{
  const mf=new Miniflare(convertV4MiniflareOptions({name:'partner-test',modules:true,script:'export default {fetch(){return new Response("test")}}',d1Databases:{DB:'partner-test'},compatibilityDate:'2026-10-08'}));
  t.after(()=>mf.dispose());
  const DB=await mf.getD1Database('DB');
  await DB.exec(await readFile(new URL('./fixtures/schema.sql',import.meta.url),'utf8'));
  await DB.exec("INSERT INTO accounts(id,email,role,status) VALUES(1,'owner@example.com','partner','pending'),(2,'dev@example.com','developer','verified'); INSERT INTO partner_profiles(account_id,name_en,intro,contact_email,pref_budget,review_note,proof_image) VALUES(1,'June','我们发行独立游戏。','private@example.com','secret','memo','proof.jpg');");
  const env={...config,DB,SESSION_SECRET:'test-only',ADMIN_EMAILS:'admin@example.com'};
  const call=async (path,data,email=env.ADMIN_EMAILS)=>{
    const body=Buffer.from(JSON.stringify({aid:9,email,exp:Date.now()+60000})).toString('base64url');
    const cookie=email?'sry_session='+body+'.'+createHmac('sha256',env.SESSION_SECRET).update(body).digest('hex'):'';
    return onRequest({env,request:new Request('https://example.com/api/admin/'+path,{headers:{cookie},method:data?'POST':'GET',body:JSON.stringify(data)}),params:{path:[path]}});
  };
  const list=async()=> (await (await call('partners')).json()).rows[0];
  const row=await list();
  const expected=Object.fromEntries(['intro',...partnerKeys].map(k=>[k,row[k]??'']));
  const args={id:1,expected,content:{contact_email:'private',intro:'ignore this'}};
  let sent;
  provider(t,payload=>{sent=payload;return {name_zh:names.name_zh,name_ko:names.name_ko,intro_en:intro.intro_en,intro_ko:intro.intro_ko}});
  for(const route of ['intro','partner-translate']){
    assert.equal((await call(route,args,null)).status,401);
    assert.equal((await call(route,args,'dev@example.com')).status,403);
    assert.equal((await call(route,{...args,id:2})).status,404);
    assert.equal((await call(route,{...args,expected:{}})).status,409);
  }
  assert.equal(sent,undefined);
  const result=await (await call('partner-translate',args)).json();
  assert.deepEqual(sent.source,{...expected,intro_zh:expected.intro});
  assert.equal(result.ok,true);
  assert.deepEqual(await list(),row);
  const saved={...args,content:{...result.content,name_en:'June',intro_en:'A reviewed introduction.'}};
  assert.equal((await call('intro',saved)).status,200);
  const updated=await list();
  assert.deepEqual(updated,{...row,...saved.content,updated_at:updated.updated_at});
  assert.equal((await call('intro',args)).status,409);
  assert.deepEqual(await (await onRequestGet({env})).json(),[]);
  assert.equal((await call('review',{id:1,action:'approve'})).status,200);
  const [published]=await (await onRequestGet({env})).json();
  for(const key of partnerKeys)assert.equal(published[key],saved.content[key]);
});

test('partner ordering is admin-only, atomic and consistent with the unfiltered public catalog',async t=>{
  const mf=new Miniflare(convertV4MiniflareOptions({name:'order-test',modules:true,script:'export default {fetch(){return new Response("test")}}',d1Databases:{DB:'order-test'}}));
  t.after(()=>mf.dispose());
  const DB=await mf.getD1Database('DB');
  await DB.exec(await readFile(new URL('./fixtures/schema.sql',import.meta.url),'utf8'));
  await DB.exec("INSERT INTO accounts(id,email,role,status) VALUES(1,'one@example.org','partner','verified'),(2,'two@example.org','partner','pending'),(3,'three@example.org','partner','verified'),(4,'four@example.org','partner','verified'),(5,'five@example.org','developer','verified'); INSERT INTO partner_profiles(account_id,name_en) VALUES(1,'First'),(2,'Pending'),(3,'Third'),(4,'Fourth'),(5,'Developer');");
  const env={DB,SESSION_SECRET:'test-only',ADMIN_EMAILS:'admin@example.org'};
  async function call(data,email=env.ADMIN_EMAILS,path='partners-order'){
    const body=Buffer.from(JSON.stringify({aid:9,email,exp:Date.now()+60000})).toString('base64url');
    const cookie=email?'sry_session='+body+'.'+createHmac('sha256',env.SESSION_SECRET).update(body).digest('hex'):'';
    const request=new Request('https://example.org/api/admin/'+path,{headers:{cookie},method:data?'POST':'GET',body:JSON.stringify(data)});
    return onRequest({env,request,params:{path:[path.split('?')[0]]}});
  }
  const published=async()=> (await (await onRequestGet({env})).json()).map(p=>p.id);
  const positions=async path=> (await (await call(undefined,env.ADMIN_EMAILS,path)).json()).rows.map(p=>p.id);
  const expected=[4,3,1],ids=[1,4,3];
  assert.deepEqual(await positions(),expected);
  for (const data of [undefined,{ids,expected}]){
    assert.equal((await call(data,null)).status,401);
    assert.equal((await call(data,'other@example.org')).status,403);
  }
  for (const invalid of [[1,1,4],[4,3],[4,3,2],['4',3,1]]){
    assert.equal((await call({ids:invalid,expected})).status,400);
  }
  assert.equal((await call({ids:[1,3],expected:[3,1]})).status,409);
  assert.deepEqual(await published(),expected);
  const saved=await call({ids,expected});
  assert.equal(saved.status,200,await saved.text());
  assert.deepEqual(await published(),ids);
  assert.deepEqual(await positions('partners?status=verified'),ids);
  assert.equal((await call({ids:[3,1,4],expected})).status,409);
  await DB.exec("UPDATE accounts SET status='verified' WHERE id=2;");
  assert.equal((await call({ids:expected,expected:ids})).status,409);
  assert.deepEqual(await published(),[...ids,2]);
  assert.equal((await DB.prepare("SELECT sort FROM partner_profiles WHERE account_id=5").first()).sort,0);
});
