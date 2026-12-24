const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=process.env.ADMIN_BASE||'http://127.0.0.1:8811';
const dir=process.env.SCREENSHOT_DIR;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const p=await b.newPage({viewport:{width:1440,height:1100}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(12000);
  const intro='我们专注于独立游戏的全球发行，擅长策略和叙事类作品。';
  const row={id:1,profile_id:1,status:'pending',login_email:'team@example.com',name_en:'Northlight Games',name_zh:'北光游戏',intro,region:'CN',kinds:['publishing','investment'],created_at:'2026-12-22 14:35',markets:['Global'],genres:['Strategy','Narrative'],proof_type:'work_email',verified_email:'team@example.com',contact_email:'private@example.com'};
  const full={intro_en:'We publish indie games worldwide, focusing on strategy and narrative titles.',intro_zh:intro,intro_ko:'전략 및 내러티브 중심의 인디 게임을 전 세계에 퍼블리싱합니다.',name_ko:'노스라이트 게임즈'};
  const rows=[row,{...row,...full,id:2,name_en:'Orbit Publishing',name_zh:'',name_ko:'',region:'KR',kinds:['publishing'],login_email:'partner@example.com'},{...row,id:3,name_en:'Juniper Fund',name_zh:'',region:'GB',kinds:['investment'],login_email:'invest@example.com',verified_email:null}];
  row.works=[{title:'Demo <Game>',url:'https://example.com/game'}];
  row.editorial_works=true;
  rows.push({id:6,profile_id:null,login_email:'empty@example.com',status:'pending'});
  let release,saved,reviewed,translations=0;
  const gate=new Promise(resolve=>release=resolve);
  await p.route('**/*',async route=>{
    const req=route.request(),u=new URL(req.url());
    if(u.origin!==base)return route.abort();
    if(!u.pathname.startsWith('/api/'))return req.method()==='GET'?route.continue():route.abort();
    let json={ok:true};
    const path=u.pathname.split('/').pop();
    if(path==='partners')Object.assign(json,{rows,counts:{pending:4,verified:6,rejected:1}});
    if(path==='partner-translate'){
      translations++;
      assert.equal(JSON.stringify(req.postDataJSON()).includes('private@example.com'),false);
      await gate;
      Object.assign(json,{content:full,translated_fields:Object.keys(full)});
    }
    if(path==='intro'){saved=req.postDataJSON();json.content=saved.content;Object.assign(row,saved.content)}
    if(path==='review')reviewed=req.postDataJSON();
    if(path==='games')Object.assign(json,{rows:[{id:4,t_en:'Daybreak',stage:'Demo',status:'pending'}],counts:{pending:1}});
    if(path==='accounts')Object.assign(json,{rows:[{id:5,email:'sample@example.com',role:'partner',status:'verified'}],counts:{partner:1}});
    await route.fulfill({json});
  });
  const shot=async name=>{if(dir){fs.mkdirSync(dir,{recursive:true});await p.screenshot({path:dir+'/'+name+'.png'})}};
  if(process.env.ADMIN_BASE)await p.goto(base+'/admin');
  if(!process.env.ADMIN_BASE)await p.goto(base+'/admin.html');
  await p.waitForSelector('.row');
  assert.equal(await p.locator('#list textarea').count(),0);await shot('queue');
  const empty=p.locator('[data-id="6"]');
  await empty.locator('.rhead').click();
  assert.equal(await empty.locator('[data-task],.abtn.ok').count(),0);
  assert.equal(await empty.locator('.danger-zone button').count(),1);
  await empty.locator('.rhead').click();
  await p.check('#missing');assert.equal(await p.locator('.row:visible').count(),2);
  await p.fill('#lookup','北光');assert.equal(await p.locator('.row:visible').count(),1);
  await p.fill('#lookup','');await p.uncheck('#missing');
  await p.locator('.rhead').first().press('Enter');
  assert.equal(await p.textContent('.row.open a[href="https://example.com/game"]'),'Demo <Game> ↗');
  assert.match(await p.innerText('.row.open'),/确认平台整理的作品/);
  await p.click('[data-task=translate]');
  await p.fill('#iko-1','직접 입력한 한국어 소개입니다.');
  release();
  await p.waitForFunction(()=>document.querySelector('#izh-1').value.length);
  assert.equal(await p.inputValue('#iko-1'),'직접 입력한 한국어 소개입니다.');
  assert.equal(saved,undefined);assert.equal(reviewed,undefined);
  p.once('dialog',d=>d.dismiss());await p.click('[data-m=games]');
  assert.equal(await p.locator('.translations').count(),1);
  await p.click('[data-task=reset]');assert.equal(await p.inputValue('#ien-1'),'');
  await p.click('[data-task=translate]');await p.waitForFunction(()=>document.querySelector('#ien-1').value.length);
  await p.evaluate(()=>document.querySelector('.row').scrollIntoView());await shot('translations');
  for(const w of [320,390,768,960,1360]){
    await p.setViewportSize({width:w,height:940});
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && [...document.querySelectorAll('.locale input,.locale textarea')].every(el=>el.getBoundingClientRect().right<=innerWidth)),String(w));
    if(w===390){await p.evaluate(()=>document.querySelector('.translations').scrollIntoView());await shot('mobile')}
  }
  await p.getByRole('button',{name:'通过',exact:true}).click();
  assert.equal(reviewed,undefined);assert.match(await p.locator('.feedback').textContent(),/请先保存/);
  await p.click('[data-task=save]');await p.waitForFunction(()=>document.querySelector('.feedback').textContent.includes('已保存'));
  assert.equal(saved.content.intro_zh,intro);assert.equal(saved.expected.intro,intro);assert.equal(saved.expected.intro_zh,'');
  assert.equal(reviewed,undefined);assert.equal(translations,2);
  assert.equal(await p.locator('.coverage').first().textContent(),'三语齐全');
  await p.click('[data-m=games]');await p.waitForSelector('[data-game]');await shot('games');
  await p.click('[data-m=accounts]');await p.waitForSelector('[data-id="5"]');await shot('accounts');
  assert.deepEqual(errors,[]);console.log('PASS: partner queue, multilingual drafts, protected edits, explicit save and responsive admin');
 } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
