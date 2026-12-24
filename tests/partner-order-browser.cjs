const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.ADMIN_BASE||'http://127.0.0.1:8811';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:800}});
    page.setDefaultTimeout(8000);
    const errors=[],writes=[];
    page.on('pageerror',e=>errors.push(e.message));
    let rows=['Northlight Games','测试游戏公司','Waterfront Interactive','Dawn <Games>','Paper Games','Aurora'].map((name_en,i)=>({
      name_en,id:i+1,profile_id:i+1,status:'verified',region:'CN',kinds:['publishing']
    }));
    let conflict=false;
    await page.route('**/*',async route=>{
      const req=route.request(),url=new URL(req.url());
      if(url.origin!==base)return route.abort();
      if(!url.pathname.startsWith('/api/'))return req.method()==='GET'?route.continue():route.abort();
      const path=url.pathname.split('/').pop();
      if(req.method()==='POST'){
        writes.push({path,...req.postDataJSON()});
        if(conflict)return route.fulfill({status:409,json:{ok:false,error:'order_changed'}});
        rows=writes.at(-1).ids.map(id=>rows.find(r=>r.id===id));
        return route.fulfill({json:{ok:true,count:rows.length}});
      }
      return route.fulfill({json:{ok:true,rows:path==='partners-order'||url.searchParams.get('status')==='verified'?rows:[],counts:{verified:6}}});
    });
    await page.goto(base+(process.env.ADMIN_BASE?'/admin':'/admin.html'));
    await page.click('#tab-verified');
    await page.waitForSelector('#list .row');
    await page.fill('#lookup','Northlight');
    const open=async()=>{
      await page.click('#partner-sort');
      await page.waitForSelector('#po-rows li');
      assert.equal(await page.locator('#po-rows li').count(),6);
    };
    const read=async(selector='#po-rows li')=>page.locator(selector).evaluateAll(nodes=>nodes.map(n=>+n.dataset.id));
    await open();
    assert.ok(await page.isDisabled('#po-save'));
    assert.equal(await page.textContent('#po-rows li:nth-child(4) strong'),'Dawn <Games>');
    await page.dragAndDrop('#po-rows li:first-child .po-grip','#po-rows li:last-child');
    assert.deepEqual(await read(),[2,3,4,5,6,1]);
    if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/order.png'});
    await page.click('#po-cancel');
    assert.deepEqual(writes,[]);
    await open();
    assert.deepEqual(await read(),[1,2,3,4,5,6]);
    for(const width of [320,375,390,768]){
      await page.setViewportSize({width,height:700});
      assert.ok(await page.evaluate(()=>['#partner-order','#po-rows','.toolbar'].every(sel=>{
        const el=document.querySelector(sel);
        return el.scrollWidth<=el.clientWidth && el.getBoundingClientRect().right<=innerWidth;
      })),String(width));
      if(width===375 && process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/order-mobile.png'});
    }
    await page.click('#po-rows li:last-child [data-move=top]');
    await page.click('#po-rows li:first-child [data-move=down]');
    await page.click('#po-rows li:last-child [data-move=up]');
    await page.click('#po-save');
    await page.waitForSelector('#partner-order',{state:'hidden'});
    const ids=[1,6,2,3,5,4];
    assert.deepEqual(writes,[{path:'partners-order',ids,expected:[1,2,3,4,5,6]}]);
    assert.deepEqual(await read('#list .row'),ids);
    assert.equal(await page.locator('#list .row:visible').count(),1);
    conflict=true;
    await open();
    await page.click('#po-rows li:last-child [data-move=top]');
    await page.click('#po-save');
    await page.getByText('重新加载',{exact:true}).waitFor();
    await page.click('#po-save');
    await page.waitForSelector('#po-rows li');
    assert.deepEqual(await read(),ids);
    await page.keyboard.press('Escape');
    await page.click('[data-m=games]');
    assert.equal(await page.isVisible('#partner-sort'),false);
    assert.deepEqual(errors,[]);
    console.log('PASS: unfiltered partner ordering, drag, cancel, mobile buttons, save and conflict reload');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
