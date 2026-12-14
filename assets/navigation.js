// Single navigation and language preference for all visitor-facing pages.
const SryNav = (() => {
  const nav = document.querySelector('nav.nav');
  const page = nav.dataset.page;
  document.body.dataset.page = page;
  const languages = ['en','zh','ko'];
  const saved = () => {
    try { return localStorage.getItem('sry_lang'); } catch { return null; }
  };
  let language = saved();
  if (!languages.includes(language)) language = 'en';
  let account = '', onChange;
  const words = {
    powered: ['by SRY Interactive ↗','由 SRY Interactive 出品 ↗','SRY Interactive 제공 ↗'],
    projects: ['Projects','项目','프로젝트'],
    partners: ['Partners','合作发行商','파트너'],
    events: ['Events','行业活动','행사'],
    soon: ['Soon','即将开放','준비 중'],
    submit: ['Submit game','提交游戏','게임 제출'],
    login: ['Sign in','登录','로그인'],
    account: ['My account','个人中心','내 계정'],
    main: ['Main navigation','主导航','주요 메뉴'],
    lang: ['Language','语言','언어']
  };
  const t = key => words[key][languages.indexOf(language)];
  nav.innerHTML = `
    <div class="brand">
      <a class="logo" href="/"><span class="mark"></span>SRY GAME HUB</a>
      <a class="poweredby" href="https://sryinteractive.com" target="_blank" rel="noopener" data-label="powered"></a>
    </div>
    <div class="nav-links">
      <a href="/" data-label="projects"></a>
      <a href="/partners.html" data-label="partners"></a>
      <span class="soon"><span data-label="events"></span><small data-label="soon"></small></span>
    </div>
    <div class="lang" id="lang" role="group">
      <button type="button" lang="en" data-l="en">EN</button>
      <button type="button" lang="zh-Hans" data-l="zh">中文</button>
      <button type="button" lang="ko" data-l="ko">한국어</button>
    </div>
    <a class="acct" id="acct" href="/login.html"></a>
    ${page==='index' ? '<a class="cta" href="/submit-game.html" id="cta" data-label="submit"></a>' : ''}`;
  const langBar = nav.querySelector('#lang'), acct = nav.querySelector('#acct');
  const active = ({index:'projects',game:'projects',partner:'partners',partners:'partners'})[page];
  if (active) nav.querySelector('[data-label="'+active+'"]').setAttribute('aria-current','page');
  function paintAccount(){
    acct.href = account ? '/account.html' : '/login.html';
    acct.textContent = account || t('login');
    acct.setAttribute('aria-label',account ? t('account')+' · '+account : t('login'));
    acct.classList.toggle('signed-in',!!account);
    if (page===(account?'account':'login')) acct.setAttribute('aria-current','page');
    else acct.removeAttribute('aria-current');
  }
  function viewer(user){
    account = user && (user.loggedIn || user.ok) && !user.needsRole && user.email
      ? user.email.split('@')[0].slice(0,18) : '';
    paintAccount();
  }
  function paint(){
    document.documentElement.lang = language==='zh'?'zh-Hans':language;
    document.body.lang = language;
    nav.setAttribute('aria-label', t('main'));
    langBar.setAttribute('aria-label', t('lang'));
    for(const el of nav.querySelectorAll('[data-label]')) el.textContent=t(el.dataset.label);
    for(const b of langBar.children) b.setAttribute('aria-pressed',String(b.dataset.l===language));
    paintAccount();
  }
  function change(next) {
    if(!languages.includes(next) || next===language) return;
    language=next;
    paint();
    if(onChange) onChange(language);
  }
  langBar.addEventListener('click', e=>{
    const b=e.target.closest('button');
    if(!b) return;
    try { localStorage.setItem('sry_lang',b.dataset.l); } catch {}
    change(b.dataset.l);
  });
  window.addEventListener('pageshow', e=>{ if(e.persisted) change(saved()); });
  paint();
  if(['index','partners','terms'].includes(page)){
    fetch('/api/auth/me').then(r=>r.json()).then(viewer).catch(()=>{});
  }
  return {get language(){return language;},onLanguage(fn){onChange=fn;},viewer};
})();
