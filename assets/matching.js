// Shared private commercial fields. All submitted amounts are whole USD per project.
const SryMatch = (()=>{
  const words={
    mode:['Funding range','资金范围','자금 범위'],
    partner:['Funding offered per project','单个项目可提供的资金范围','프로젝트당 지원 가능 금액'],
    developer:['Funding needed per project','单个项目的资金需求范围','프로젝트당 필요 자금'],
    game:['Funding needed for this game','这款游戏需要的资金范围','이 게임에 필요한 자금'],
    defaultPrivacy:['Optional · Private unless you choose to share the categories below.','选填 · 默认保密，可在下方选择公开部分信息。','선택 · 기본은 비공개이며 아래에서 일부 항목을 공개할 수 있습니다.'],
    privacy:['Optional · Only visible to you and SRY reviewers.','选填 · 仅你和 SRY 审核团队可见。','선택 · 본인과 SRY 심사팀만 볼 수 있습니다.'],
    shared:['Shared between your partner profile and recommendation preferences.','入驻资料和推荐偏好共用这一资金范围。','파트너 프로필과 추천 설정에 같은 자금 범위가 적용됩니다.'],
    defaultHint:['Used as a default for new games. You can change it per game.','作为新投稿的默认值。每款游戏都可以单独调整。','새 게임의 기본값이며 게임별로 변경할 수 있습니다.'],
    total:['Total cash support in USD, excluding services. This is an estimate, not a commitment.','填写预计可提供的现金总额（美元），不计入服务折价。仅供匹配，不构成承诺。','서비스 비용을 제외한 현금 지원 총액(USD)입니다. 매칭용 예상치로 확약이 아닙니다.'],
    needHint:['Enter external funding sought in USD, excluding money already secured.','填写希望获得的外部资金总额（美元），不含已落实的部分。','이미 확보한 자금을 제외한 외부 자금 수요(USD)를 입력하세요.'],
    legacy:['Previous budget note','原预算记录','기존 예산 메모'],
    unspecified:['Not specified','暂不填写','미입력'],
    range:['Set range','填写区间','범위 입력'],
    negotiable:['Negotiable','可协商','협의 가능'],
    noOffer:['No cash support','不提供资金','자금 지원 없음'],
    noNeed:['No funding needed','无需资金','자금 불필요'],
    min:['Minimum (USD)','最低金额（美元）','최소 금액 (USD)'],
    max:['Maximum (USD)','最高金额（美元）','최대 금액 (USD)'],
    amountHint:['Choose an example or enter whole dollars. For a fixed amount, enter the same value twice.','可点选示例或自填整数。固定金额请在两栏填写相同数字。','예시를 선택하거나 정수로 입력하세요. 고정 금액은 두 칸에 동일하게 입력하세요.'],
    amountError:['Enter both amounts in whole USD. Maximum must be positive and at least the minimum.','请填写两个整数金额。最低可为 0，最高须大于 0 且不低于最低金额。','두 금액을 정수로 입력하세요. 최대 금액은 0보다 크고 최소 금액 이상이어야 합니다.'],
    types:['Funding types · select all that apply','资金形式（可多选）','자금 유형 · 복수 선택'],
    investment:['Investment','项目投资','프로젝트 투자'],
    mg:['Publishing guarantee (MG)','发行保底金（MG）','퍼블리싱 최소 보장금(MG)'],
    development:['Development advance','开发预付款','개발 선급금'],
    other:['Other','其他','기타'],
    platforms:['Platforms of interest','关注平台','관심 플랫폼'],
    stages:['Stages considered','接受的项目阶段','검토 가능한 개발 단계'],
    services:['Support you can provide','能提供的支持','지원 가능 분야'],
    regions:['Publishing or investment territories','可发行或投资的地区','퍼블리싱 또는 투자 가능 지역'],
    ideal:['What would make a project a good fit?','理想合作项目及其他要求','희망 프로젝트와 추가 조건'],
    about:['Location, team size and portfolio','团队所在地、规模与作品集','팀 소재지, 규모 및 포트폴리오'],
    more:['Platforms, development stages and services','关注平台、项目阶段与支持服务','관심 플랫폼, 개발 단계 및 지원 분야'],
    country:['Studio location','团队所在国家或地区','팀 소재 국가 또는 지역'],
    team:['Team size','团队规模','팀 규모'],
    solo:['Solo','个人开发者','1인'],
    portfolio:['Website or portfolio','官网或作品集','웹사이트 또는 포트폴리오'],
    urlError:['Use a full https:// or http:// URL.','请填写完整的 https:// 或 http:// 链接。','https:// 또는 http://로 시작하는 주소를 입력하세요.'],
    release:['Expected release month','预计发售月份','출시 예정 월'],
    demo:['Playable demo','可玩 Demo','플레이 가능한 데모'],
    available:['Publicly available','已公开','공개 중'],
    request:['Available on request','可按需提供','요청 시 제공'],
    planned:['In preparation','准备中','준비 중'],
    none:['None','暂无','없음'],
    wishlists:['Steam wishlists','Steam 愿望单数量','Steam 위시리스트 수'],
    rights:['Available publishing rights','仍可授权发行的地区','퍼블리싱 권리 제공 가능 지역'],
    licensed:['Already licensed territories or restrictions','已签约地区或授权限制','기계약 지역 또는 권리 제한'],
    purpose:['Planned use of funding','资金用途','자금 사용 계획'],
    project:['Release, demo, wishlists, rights and use of funds','发售计划、Demo、愿望单、授权与资金用途','출시, 데모, 위시리스트, 권리 및 자금 용도'],
    edit:['Funding & rights','资金与授权','자금 및 권리'],
    save:['Save changes','保存修改','변경 사항 저장'],
    saved:['Saved','已保存','저장 완료'],
    failed:['Could not save. Please check your entries and retry.','保存失败，请核对后重试。','저장하지 못했습니다. 입력값을 확인하고 다시 시도하세요.'],
    close:['Close','关闭','닫기'],
    PC:['PC','PC','PC'], Console:['Console','主机','콘솔'],Mobile:['Mobile','移动端','모바일'],
    'In Development':['In development','开发中','개발 중'],Demo:['Demo','Demo','데모'],
    Playtest:['Playtest','测试中','테스트 중'],'Early Access':['Early access','抢先体验','얼리 액세스'],Released:['Released','已发售','출시됨'],
    publishing:['Publishing','发行','퍼블리싱'],marketing:['Marketing','市场推广','마케팅'],localization:['Localization','本地化','현지화'],
    porting:['Porting','平台移植','포팅'],qa:['QA','测试','QA'],distribution:['Distribution','渠道分销','유통'],
    production:['Production','联合开发','공동 개발'],funding:['Funding','资金支持','자금 지원'],
    Overseas:['Outside mainland China','中国大陆以外','중국 본토 외'],
    Global:['Worldwide','全球','글로벌'],China:['Mainland China','中国大陆','중국 본토'],'HK-TW-MO':['Hong Kong, Macao & Taiwan','中国港澳台','홍콩·마카오·대만'],
    Japan:['Japan','日本','일본'],Korea:['Korea','韩国','한국'],'North America':['North America','北美','북미'],Europe:['Europe','欧洲','유럽'],
    SEA:['Southeast Asia','东南亚','동남아시아'],'Latin America':['Latin America','拉丁美洲','중남미'],Other:['Other','其他','기타']
  };
  const label=(key,lang)=>words[key]?.[{en:0,zh:1,ko:2}[lang]??0]??key;
  const regions=['Global','China','Overseas','HK-TW-MO','Japan','Korea','North America','Europe','SEA','Latin America','Other'];
  const options={
    platforms:['PC','Console','Mobile'],stages:['In Development','Demo','Playtest','Early Access','Released'],
    types:['investment','mg','development','other'],regions,available:regions,
    services:['publishing','marketing','localization','porting','qa','distribution','production','funding'],
    team:['solo','2-5','6-15','16+'],demo:['available','request','planned','none'],
    wishlists:['under1k','1k-10k','10k-50k','50k-100k','100k+']
  };
  const display=(v,l)=>({'under1k':'< 1,000','1k-10k':'1,000 – 9,999','10k-50k':'10,000 – 49,999','50k-100k':'50,000 – 99,999','100k+':'100,000+'}[v]||label(v,l));
  const format=n=>n.toLocaleString('en-US');
  const parse=v=>/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(v.trim())?Number(v.replaceAll(',','')):NaN;
  const bad=v=>!Number.isSafeInteger(v)||v>999999999999;
  function selectRegion(old,value) {
    if(old.includes(value))return old.filter(x=>x!==value);
    if(value==='Global')return ['Global'];
    if(value==='Overseas')return [...old.filter(x=>x==='China'),value];
    return [...old.filter(x=>x!=='Global' && (value==='China'||x!=='Overseas')),value];
  }
  const amount=(f,role,l)=>f?.mode==='range' ? 'USD '+format(f.min)+' – '+format(f.max)
    : label(f?.mode==='none' ? role==='partner'?'noOffer':'noNeed' : f?.mode||'unspecified',l);
  const preset=[[0,10000],[10000,50000],[50000,100000],[100000,250000],[250000,500000],[500000,1000000]];
  const fields={
    developer:['country','team','portfolio'],partner:['platforms','stages','services','ideal','regions'],
    game:['release','demo','wishlists','available','licensed','purpose'],prefs:[]
  };
  function summary(data,role,l) {
    if(!data) return [];
    const rows=[];
    if(data.funding && data.funding.mode!=='unspecified'){
      rows.push([label(role,l),amount(data.funding,role,l)]);
      if(data.funding.types.length)rows.push([label('types',l),data.funding.types.map(v=>display(v,l)).join(' · ')]);
    }
    for(const key of fields[role]) {
      let value=data[key];
      if (Array.isArray(value)) value=value.map(v=>display(v,l)).join(' · ');
      else if (value && options[key]) value=display(value,l);
      if(value)rows.push([label(key==='available'?'rights':key,l),value]);
    }
    return rows;
  }
  function element(tag,cls,text){
    const e=document.createElement(tag);
    if(cls)e.className=cls;
    if(text!==undefined)e.textContent=text;
    return e;
  }
  function mount(root,scope,language,initial={},countryCodes=[]) {
    const role=scope==='prefs'?'partner':scope;
    let lang=language, model, min, max, rangeBox, typeBox, error, details, legacy='';
    const t=key=>label(key,lang);
    root.classList.add('matching');
    function set(data,oldNote=''){
      const f=data?.funding;
      legacy=oldNote;
      model={...data,funding:{mode:'unspecified',types:[],...f}};
      min=f?.min==null?'':format(f.min);
      max=f?.max==null?'':format(f.max);
      details=null;
      render();
    }
    function choices(parent,key,values,target,exclusive=false) {
      const group=element('div','match-options');
      group.dataset.key=key;
      group.setAttribute('role','group');
      group.setAttribute('aria-label',t(key==='available'?'rights':key));
      const selected=()=>exclusive?[target[key]]:target[key]||[];
      const paint=()=>Array.from(group.children).forEach(b=>b.setAttribute('aria-pressed',selected().includes(b.value)));
      for(const value of values){
        const b=element('button','',value==='none'?t(role==='partner'?'noOffer':'noNeed'):t(value));
        b.type='button';b.value=value;
        b.onclick=()=>{
          const old=selected();
          if(exclusive)target[key]=value;
          else if(old.includes(value))target[key]=old.filter(x=>x!==value);
          else if(values===regions)target[key]=selectRegion(old,value);
          else target[key]=[...old,value];
          paint();
          if(exclusive)syncMode();
        };
        group.append(b);
      }
      paint();
      parent.append(group);
    }
    function syncMode(){
      const {mode}=model.funding;
      rangeBox.hidden=mode!=='range';
      typeBox.hidden=mode!=='range'&&mode!=='negotiable';
      error.hidden=true;
    }
    function field(parent,key) {
      const text=t(key==='available'?'rights':key);
      if(['platforms','stages','regions','available','services'].includes(key)){
        parent.append(element('h4','',text));
        choices(parent,key,options[key],model);
        return;
      }
      const wrapper=element('label','',text);
      let input;
      if(key==='country'||options[key]){
        input=element('select');
        input.add(new Option(t('unspecified'),''));
        let dn;
        if(key==='country' && Intl.DisplayNames)dn=new Intl.DisplayNames(lang,{type:'region'});
        const names=(options[key]||countryCodes).map(v=>[v,dn?dn.of(v):display(v,lang)]);
        if(key==='country')names.sort((a,b)=>a[1].localeCompare(b[1],lang));
        for(const [value,name] of names)input.add(new Option(name,value));
      } else if(key==='portfolio'||key==='release'){
        input=element('input');
        input.type=key==='portfolio'?'url':'month';
        if(key==='portfolio'){input.placeholder='https://';input.maxLength=400;}
        else {input.min='1900-01';input.max='2199-12';input.placeholder='YYYY-MM';}
      } else {
        input=element('textarea');input.maxLength=key==='ideal'?400:300;input.rows=2;
      }
      input.value=model[key]||'';input.name=key;
      input.oninput=()=>{model[key]=input.value;input.setCustomValidity('');};
      wrapper.append(input);parent.append(wrapper);
    }
    function render(){
      const f=model.funding;
      const box=element('div','match-box');
      box.append(element('h3','',t(role)+' · USD'),element('p','',t('privacy')));
      if(role==='partner')box.append(element('p','',t('shared')));
      if(role==='developer')box.append(element('p','',t('defaultHint')));
      if(legacy && f.mode==='unspecified')box.append(element('p','',t('legacy')+' · '+legacy));
      choices(box,'mode',['unspecified','range','negotiable','none'],f,true);
      rangeBox=element('div','match-range');
      const amounts=element('div','match-pair');
      const shortcuts=element('div','match-options match-presets');
      const markPreset=()=>Array.from(shortcuts.children).forEach((b,i)=>
        b.setAttribute('aria-pressed',parse(min)===preset[i][0] && parse(max)===preset[i][1]));
      const inputs=['min','max'].map(key=>{
        const wrap=element('label','',t(key)),input=element('input');
        input.inputMode='numeric';input.name=key;input.maxLength=15;
        input.placeholder=key==='min'?'50,000':'200,000';
        input.value=key==='min'?min:max;
        input.oninput=()=>{
          if(key==='min')min=input.value;else max=input.value;
          error.hidden=true;markPreset();
        };
        input.onblur=()=>{
          const value=parse(input.value);
          if(!bad(value)){
            input.value=format(value);
            if(key==='min')min=input.value;else max=input.value;
          }
        };
        wrap.append(input);amounts.append(wrap);
        return input;
      });
      for(const [lo,hi] of preset){
        const button=element('button','',format(lo)+' – '+format(hi));
        button.type='button';
        button.onclick=()=>{
          inputs[0].value=min=format(lo);inputs[1].value=max=format(hi);
          error.hidden=true;markPreset();
        };
        shortcuts.append(button);
      }
      markPreset();
      error=element('p','match-error',t('amountError'));error.setAttribute('role','alert');
      rangeBox.append(element('p','',t(role==='partner'?'total':'needHint')),amounts,error,element('p','',t('amountHint')),shortcuts);
      typeBox=element('div');typeBox.append(element('h4','',t('types')));
      choices(typeBox,'types',options.types,f);
      box.append(rangeBox,typeBox);syncMode();
      root.replaceChildren(box);
      if(!fields[scope].length)return;
      const open=details?.open ?? fields[scope].some(k=>k!=='regions' && model[k]?.length);
      details=element('details');
      details.open=open;
      details.append(element('summary','',t({partner:'more',developer:'about',game:'project'}[scope])),element('p','',t(scope==='partner'?'defaultPrivacy':'privacy')));
      for(const key of fields[scope])if(key!=='regions')field(details,key);
      root.append(details);
    }
    function read(){
      const {mode,types}=model.funding;
      const funding={mode,currency:'USD',types:mode==='range'||mode==='negotiable'?[...types]:[],min:null,max:null};
      if(mode==='range'){
        funding.min=parse(min);funding.max=parse(max);
        if(bad(funding.min)||bad(funding.max)||funding.max<=0||funding.min>funding.max){
          error.hidden=false;
          rangeBox.querySelector(bad(funding.min)?'[name=min]':'[name=max]').focus();
          return null;
        }
      }
      if(details)for(const input of details.querySelectorAll('input')){
        let valid=input.checkValidity();
        if(input.name==='portfolio' && input.value && !/^https?:\/\/\S+$/i.test(input.value)){
          input.setCustomValidity(t('urlError'));valid=false;
        }
        if(input.name==='release' && input.value && !/^(?:19|20|21)\d\d-(?:0[1-9]|1[0-2])$/.test(input.value)){
          input.setCustomValidity('YYYY-MM');valid=false;
        }
        if(!valid){details.open=true;input.reportValidity();return null;}
      }
      const data={funding};
      for(const key of fields[scope])if(model[key]!==undefined)data[key]=model[key];
      return data;
    }
    set(initial);
    return {set, read, language(l){if(l!==lang){lang=l;render();}}};
  }
  return {mount,summary,label,regions,selectRegion};
})();
