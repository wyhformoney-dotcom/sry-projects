const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const base = process.env.PROFILE_BASE_URL || 'http://127.0.0.1:8811';

(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',args:['--no-sandbox']});
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(6000);
    const errors=[], saves=[];
    let role='partner', profile=null, uploads=0;
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/api/**',async r=>{
      const path=new URL(r.request().url()).pathname;
      let json={ok:true};
      if(path==='/api/profile/me') Object.assign(json,{role,status:'pending',email:'login@example.com',profile});
      if(path==='/api/profile/upload') {uploads++;json.url='/images/studiologo.png';}
      if(path==='/api/profile/verify-work-code') json.verified_email=r.request().postDataJSON().email;
      if(path==='/api/profile/save') saves.push(r.request().postDataJSON());
      return r.fulfill({json});
    });
    const width=w=>page.setViewportSize({width:w,height:880});
    async function layout(name){
      for(const lang of ['en','ko','zh']){
        await page.click(`#lang [data-l="${lang}"]`);
        for(const w of [320,375,390,768,821,1024,1360]){
          await width(w);
          const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
          assert.equal(overflow,0,name+' '+lang+' '+w);
          if(process.env.PROFILE_SHOTS && lang==='zh' && [390,1360].includes(w)){
            await page.screenshot({path:process.env.PROFILE_SHOTS+'/'+name+w+'.png',fullPage:true});
          }
        }
      }
    }
    const image={name:'logo.png',mimeType:'image/png',buffer:Buffer.alloc(512)};
    const active=async n=>assert.equal(await page.locator('#step-number').textContent(),'0'+n);
    const visit=async()=>{
      await page.goto(base+'/profile.html');
      await page.waitForSelector(role==='partner'?'#f-par':'#f-dev');
    };
    await visit();
    await layout('partner');
    await page.click('#next');
    await active(1);
    assert.equal(await page.locator('#par-name-en').getAttribute('aria-invalid'),'true');
    await page.fill('#par-name-en','Northlight Games');
    await page.click('#extra-names');
    await page.fill('#par-name-zh','测试公司');
    await page.setInputFiles('#par-logofile',{...image,buffer:Buffer.alloc(5*1024*1024+1)});
    await page.waitForSelector('#logo-msg.err');
    assert.equal(uploads,0);
    await page.setInputFiles('#par-logofile',image);
    await page.waitForSelector('#par-logoprev img');
    await page.fill('#par-region','KR');
    await page.click('#country-KR');
    await page.fill('#par-intro','Studio');
    await page.fill('#par-web','https://example.com');
    await page.click('#extra-works');
    await page.fill('#work-title-0','Example');
    await page.click('#next');
    assert.equal(await page.getAttribute('#work-url-0','aria-invalid'),'true');
    await page.fill('#work-url-0','https://example.com/game');
    await page.click('#next');
    await active(2);
    await page.click('#par-kinds button:first-child');
    await page.click('#par-genres button:last-child');
    await page.click('#par-markets button:first-child');
    assert.equal(await page.isChecked('#share-topics'),false);
    await page.check('#share-topics');
    await layout('interests');
    await page.click('#prev');
    assert.equal(await page.inputValue('#par-name-zh'),'测试公司');
    await page.click('.step.last');
    await active(3);
    await page.fill('#par-email','contact@example.com');
    await page.uncheck('#par-public');
    await layout('identity');
    await page.fill('#work-email','someone@example.com');
    await page.click('#work-send');
    await page.fill('#work-code','123456');
    await page.click('#work-verify');
    await page.waitForSelector('#work-badge');
    await page.check('#par-terms');
    await page.click('#par-save');
    await page.waitForSelector('#par-msg.ok');
    assert.equal(saves[0].contact_public,false);
    assert.equal(saves[0].region,'KR');
    assert.equal(saves[0].proof_type,'work_email');
    assert.equal(saves[0].share_topics,true);
    assert.deepEqual(saves[0].works,[{title:'Example',url:'https://example.com/game'}]);
    assert.deepEqual(saves[0].genres,['Other']);
    profile={...saves[0],contact_public:0};
    await visit();
    assert.equal(await page.inputValue('#work-title-0'),'Example');
    await page.click('[data-clear="0"]');
    assert.equal(await page.inputValue('#work-url-0'),'');
    assert.equal(await page.isVisible('#translations'),true);
    await page.click('.step.last');
    await page.selectOption('#par-prooftype','steamworks');
    await page.setInputFiles('#par-file',image);
    await page.waitForSelector('#par-preview img');
    await page.check('#par-terms');
    await page.click('#par-save');
    await page.waitForSelector('#par-msg.ok');
    assert.equal(saves[1].proof_image,'/images/studiologo.png');

    role='developer';profile=null;
    await visit();
    await page.fill('#dev-studio','Pixel Grove Studio');
    await page.check('#same-email');
    await layout('developer');
    await width(390);
    await page.click('[data-preset=team]');
    await page.fill('#dev-intro','Hello');
    await page.click('#dev-save');
    await page.waitForURL('**/submit-game*');
    const {matching,...studio}=saves[2];
    assert.deepEqual(matching,{funding:{mode:'unspecified',currency:'USD',types:[],min:null,max:null}});
    assert.deepEqual(studio,{studio_name:'Pixel Grove Studio',contact_email:'login@example.com',intro:'Hello',logo:'preset:team'});
    profile=saves[2];
    await visit();
    await page.fill('#dev-email','public@example.com');
    await page.setInputFiles('#dev-logofile',image);
    await page.waitForSelector('#dev-up img');
    await page.click('#dev-save');
    await page.waitForSelector('#dev-msg.ok');
    assert.equal(saves[3].logo,'/images/studiologo.png');
    assert.equal(saves[3].contact_email,'public@example.com');
    assert.deepEqual(errors,[]);
    console.log('PASS: new and existing profiles, 3 languages, 7 widths, uploads, both verification flows and submission handoff');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
