const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',args:['--no-sandbox']});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const title = 'Rock & Roll <Final> "Demo"';
    const game = {id:1,slug:'project',t_en:title,d_en:'Hello <World>',cover:'/missing.png',screenshots:[],genres:[],platforms:[],needs:[]};
    await page.route('https://fonts.**', r=>r.abort());
    await page.route('**/api/**', r=>{
      const path = new URL(r.request().url()).pathname;
      const json = path==='/api/games' ? [game] : path==='/api/partners' ? [{id:1,name_en:'SuperLongStudioNameWithoutAnySpacesOrBreaks',
        works:[{title,url:'https://example.com/game',cover:'/missing.png'},{title:'unsafe',url:'javascript:alert(1)'}],
        topics:{platforms:['PC','Mobile'],services:['localization','production']},intro_en:'<img> **Text**\n'+title.repeat(18),kinds:['publishing'],region:'US',website:'https://example.com',steam_url:'https://example.com'}]
        : {loggedIn:true,role:'partner',email:'longaccountname@example.com',status:'verified',ids:[]};
      return r.fulfill({json});
    });
    for (const file of ['index','game','partners','partner']) {
      await page.goto('http://127.0.0.1:8812/'+file+'.html?id=1');
      if (file==='index') {
        await page.waitForSelector('.fallback');
        assert.equal(await page.locator('.fallback').textContent(),title);
        assert.equal(await page.locator('.card-title').textContent(),title);
        assert.equal(await page.locator('.card-desc').textContent(),'Hello <World>');
        await page.click('#f-featured');
        assert.equal(await page.getAttribute('#f-featured','aria-pressed'),'true');
        assert.equal(await page.isVisible('#empty'),true);
        await page.click('#clear');
        await page.click('[aria-controls="f-stage"]');
        await page.locator('#f-stage button').first().press('Space');
        assert.equal(await page.isVisible('#empty'),true);
        await page.keyboard.press('Escape');
        assert.equal(await page.isVisible('#f-stage'),false);
        await page.click('#clear');
        assert.equal(await page.locator('#grid .card').count(),1);
        assert.equal(await page.locator('#count,.results-line').count(),0);
        assert.equal(await page.locator('.card.featured').count(),0);
        // Changing the flag, not the position in the grid, controls the outline.
        game.featured = true;
        await page.reload();
        await page.waitForSelector('.card.featured .feat-badge');
        assert.ok(await page.locator('.card.featured').evaluate(card=>{
          const style = getComputedStyle(card);
          return style.borderTopWidth === '2px' && style.borderTopColor === getComputedStyle(card.querySelector('.feat-badge')).backgroundColor;
        }));
        await page.click('#f-featured');
        assert.equal(await page.locator('#grid .card.featured').count(),1);
        await page.click('#clear');
      }
      if(file==='partner'){
        await page.click('#lang [data-l="en"]');
        assert.equal(await page.locator('.work').count(),1);
        assert.equal(await page.textContent('.work strong'),title);
        assert.equal(await page.locator('#pintro img').count(),0);
        assert.equal(await page.textContent('#pintro strong'),'Text');
        await page.click('#pintro .more');
        assert.equal(await page.getAttribute('#pintro .more','aria-expanded'),'true');
        assert.equal(await page.locator('#topics dd span').count(),4);
      }
      for (const width of [320,360,390,560,768,1024,1152,1440]) {
        await page.setViewportSize({width,height:850});
        for (const lang of ['en','zh','ko']) {
          await page.locator('#lang [data-l="'+lang+'"]').click();
          const fit = await page.evaluate(()=> document.documentElement.scrollWidth<=innerWidth &&
            [...document.querySelectorAll('.nav-links a[href]')].every(a=>a.offsetWidth && a.getBoundingClientRect().right<=innerWidth));
          assert.ok(fit, file+' '+lang+' '+width);
        }
      }
    }
    assert.deepEqual(errors,[]);
    console.log('PASS: catalog navigation and literal titles across 4 pages, 8 widths and 3 languages');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
