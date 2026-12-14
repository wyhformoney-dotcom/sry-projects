const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.MATCHING_BASE_URL||'http://127.0.0.1:8811';

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
  try{
    const p=await browser.newPage({viewport:{width:390,height:860},locale:'zh-CN'});
    p.setDefaultTimeout(7000);
    const errors=[],posts={};
    const email='test@example.com';
    let role='partner',profile={name_en:'Studio',logo:'/images/studiologo.png',region:'KR',intro:'Publisher',
      kinds:['publishing'],markets:['Overseas'],contact_email:email,proof_type:'steamworks',proof_image:'/images/studiologo.png',
      pref_budget:'Older USD note'};
    const game={id:17,t_en:'Forest',status:'approved',cover:'/images/studiologo.png',slug:'forest'};
    p.on('pageerror',err=>errors.push(err.message));
    await p.addInitScript(()=>localStorage.setItem('sry_lang','zh'));
    await p.route('**/*',async route=>{
      const req=route.request(),u=new URL(req.url()),path=u.pathname;
      if(u.origin!==base)return route.abort();
      if(!path.startsWith('/api/'))return req.method()==='GET'?route.continue():route.abort();
      const json={ok:true};
      if(req.method()==='POST')posts[path]=req.postDataJSON();
      if(path==='/api/auth/me')Object.assign(json,{role,status:'verified',email,loggedIn:true,needsRole:false});
      if(path==='/api/profile/me')Object.assign(json,{role,status:'verified',email,profile});
      if(path==='/api/games-submit/create')json.translation_status='complete';
      if(path==='/api/games-submit/mine')json.rows=[game,{...game,id:18,status:'merged'}];
      if(path==='/api/admin/partners')Object.assign(json,{rows:[],counts:{}});
      return route.fulfill({json});
    });
    const visit=name=>p.goto(base+'/'+name+'.html');
    const shot=async (name,selector)=>{
      if(process.env.MATCHING_SHOTS)await p.locator(selector).screenshot({path:process.env.MATCHING_SHOTS+'/'+name+'.png'});
    };
    const layout=async name=>{
      for(const width of [320,390,1360]){
        await p.setViewportSize({width,height:860});
        const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
        assert.equal(overflow,0,name+' '+width);
      }
      await p.setViewportSize({width:390,height:860});
    };
    const button=(val)=>'.matching button[value="'+val+'"]';
    const min='.matching [name=min]',max='.matching [name=max]';
    await visit('profile');
    await p.click('#next');
    assert.match(await p.textContent('#partner-matching'),/Older USD note/);
    await p.click(button('range'));
    await p.fill(min,'100,000');
    await p.fill(max,'1');
    await p.click('#next');
    assert.ok(await p.isVisible('#partner-matching .match-error'));
    await p.fill(max,'180000');
    await p.click(button('mg'));
    await p.click('#par-markets button[value=Global]');
    await p.click('#par-markets button[value=Japan]');
    for(const lang of ['ko','en','zh']){
      await p.click(`#lang [data-l="${lang}"]`);
      await layout('partner '+lang);
      assert.equal(await p.inputValue(max),'180,000');
    }
    await shot('partner','#partner-matching .match-box');
    await p.click('#next');
    await p.check('#par-terms');
    await p.click('#par-save');
    await p.waitForSelector('#par-msg.ok');
    profile={...profile,...posts['/api/profile/save']};
    assert.deepEqual(profile.matching.funding,{mode:'range',currency:'USD',min:100000,max:180000,types:['mg']});
    assert.deepEqual(profile.matching.regions,['Japan']);
    assert.deepEqual(profile.markets,['Overseas']);
    await visit('recommend');
    await p.waitForSelector(max);
    assert.equal(await p.inputValue(max),'180,000');
    await layout('preferences');
    await p.click(button('negotiable'));
    await p.click('#save');
    await p.waitForSelector('#msg');
    assert.equal(posts['/api/profile/prefs'].funding.mode,'negotiable');
    assert.equal(posts['/api/profile/prefs'].funding.max,null);
    assert.equal('budget' in posts['/api/profile/prefs'],false);
    role='developer';profile={studio_name:'Grove',contact_email:email};
    await visit('profile');
    await p.click(button('range'));
    await p.click('.match-presets button:nth-child(3)');
    await p.click(button('investment'));
    await p.click('#studio-matching summary');
    await p.selectOption('[name=country]','KR');
    await p.selectOption('[name=team]','2-5');
    await p.fill('[name=portfolio]','https://example.com/');
    await layout('studio');
    await p.click('#dev-save');
    await p.waitForSelector('#dev-msg.ok');
    profile=posts['/api/profile/save'];
    assert.equal(profile.matching.country,'KR');
    assert.equal(profile.matching.funding.min,50000);
    await visit('submit-game');
    await p.waitForSelector(min);
    assert.equal(await p.inputValue(min),'50,000');
    await p.fill(min,'25,000');
    await p.click('#game-matching summary');
    await p.selectOption('[name=demo]','request');
    await p.selectOption('[name=wishlists]','10k-50k');
    await p.click('[data-key=available] [value=Europe]');
    await p.fill('[name=licensed]','Private <em>note</em>');
    await p.fill('[name=purpose]','QA');
    await layout('game');
    await shot('game','#game-matching');
    await p.fill('#t-en','Forest');
    await p.fill('#full-en','A narrative adventure.');
    await p.evaluate(()=>{
      selStage=['Demo'];selGenres=['Adventure'];selPlatforms=['PC'];selMarket=['Global'];selNeeds=['Seeking Investment'];
      coverUrl='/images/studiologo.png';shotUrls=[coverUrl];
    });
    await p.check('#terms-agree');
    await p.click('#submit');
    await p.waitForSelector('#msg.ok');
    game.matching=posts['/api/games-submit/create'].matching;
    assert.equal(game.matching.funding.min,25000);
    assert.equal('country' in game.matching,false);
    assert.deepEqual(game.matching.available,['Europe']);
    assert.equal(game.matching.wishlists,'10k-50k');
    assert.equal(profile.matching.funding.min,50000);
    await visit('account');
    await p.waitForSelector('[data-matching="17"]');
    assert.equal(await p.isVisible('#locked'),false);
    await p.click('[data-matching="17"]');
    assert.equal(await p.locator('[data-matching="18"]').count(),0);
    assert.equal(await p.inputValue(min),'25,000');
    await shot('dialog','#matching-dialog');
    await p.click(button('none'));
    await p.click('#matching-save');
    await p.waitForSelector('#matching-dialog',{state:'hidden'});
    const edit=posts['/api/games-submit/matching'];
    assert.equal(edit.game_id,17);
    assert.deepEqual(edit.matching.funding,{mode:'none',min:null,max:null,currency:'USD',types:[]});
    assert.equal(edit.matching.licensed,game.matching.licensed);
    await p.click('[data-matching="17"]');
    assert.equal(await p.getAttribute(button('none'),'aria-pressed'),'true');
    await visit('admin');
    const html=await p.evaluate(data=>matchingHtml(data,'game'),game.matching);
    assert.match(html,/USD 25,000 – 100,000/);
    assert.match(html,/&lt;em&gt;note/);
    assert.deepEqual(errors,[]);
    console.log('PASS: private funding validation, shared preferences, localized responsive forms, game overrides, account edits and admin display');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
