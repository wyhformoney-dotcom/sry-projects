// Per-row drafts stay in the admin page only. Only an explicit save writes translations.
const PartnerEditor = (() => {
  const languages = {zh:'中文', en:'English', ko:'한국어'};
  const keys = Object.keys(languages).flatMap(l=>['name_'+l,'intro_'+l]);
  const snapshot = data => Object.fromEntries(['intro',...keys].map(k=>[k,data[k]??'']));
  const esc = SrySafety.escape;
  const errors = {
    translation_unconfigured:'翻译服务尚未配置，请检查游戏审核使用的翻译设置。',
    translation_failed:'翻译未完成或未通过语言、长度校验。原内容已保留，请重试。',
    edit_conflict:'此资料已被修改。请复制需要保留的内容，刷新后再核对。',
    intro_required:'请先填写至少一种语言的简介。',
    name_required:'请保留英文公司名。',
    partner_not_found:'合作方尚未提交资料，或资料已删除。',
    invalid_length:'公司名限 120 字，简介限 600 字。'
  };
  function badge(data) {
    if (data.profile_id === null) return '未提交资料';
    const n=Object.keys(languages).filter(l=>data['intro_'+l]?.trim()).length;
    return n===3?'三语齐全':('简介 '+n+'/3');
  }
  function panel(r) {
    if (r.profile_id === null) return '<p class="note">该账号尚未提交合作方资料。</p>';
    return `<section class="translations">
      <div class="section-head"><h3>多语言资料</h3>
        <button class="abtn translate" data-task="translate">一键补全三语</button></div>
      <div class="source"><b>提交原文</b><p>${esc(r.intro||'未填写')}</p></div>
      <p class="hint">自动补全公司名与简介，修复语言不符的简介。请核对品牌名和译文后再保存。</p>
      <div class="locales">${Object.entries(languages).map(([l,label])=>`
        <div class="locale" lang="${l}"><b>${label}</b>
          <input data-key="name_${l}" aria-label="${label} 公司名" maxlength="120" placeholder="公司名" value="${esc(r['name_'+l])}">
          <textarea id="i${l}-${r.id}" data-key="intro_${l}" aria-label="${label} 简介" maxlength="600" placeholder="公司简介">${esc(r['intro_'+l])}</textarea>
        </div>`).join('')}</div>
      <div class="acts">
        <button class="abtn ok" data-task="save">保存三语资料</button>
        <button class="abtn" data-task="reset" disabled>撤销修改</button>
        ${r.intro ? '<button class="abtn quiet" data-task="redo">按原文重译简介</button>' : ''}
      </div>
      <p class="feedback" role="status"></p>
    </section>`;
  }
  function bind(row, data, updateSummary) {
    const box=row.querySelector('.translations');
    if(!box)return;
    const inputs=[...box.querySelectorAll('[data-key]')];
    const read=()=>Object.fromEntries(inputs.map(el=>[el.dataset.key,el.value.trim()]));
    const msg=box.querySelector('.feedback');
    const info=(s,error=false)=>{msg.textContent=s;msg.classList.toggle('error',error)};
    let saved=snapshot(data), busy=false;
    function sync() {
      const draft=read();
      const dirty=keys.some(k=>draft[k]!==saved[k].trim());
      row.classList.toggle('unsaved',dirty);
      row.querySelector('.coverage').textContent=dirty?'未保存':badge(data);
      for (const b of box.querySelectorAll('button')) {
        b.disabled=busy || (!dirty && ['reset','save'].includes(b.dataset.task));
      }
      for(const el of inputs)el.classList.toggle('modified',draft[el.dataset.key]!==saved[el.dataset.key].trim());
      return dirty;
    }
    box.oninput=()=>{const dirty=sync();if(!busy)info(dirty?'修改尚未保存。':'')};
    box.onclick=async event=>{
      const button=event.target.closest('button[data-task]');
      if(!button||busy)return;
      const task=button.dataset.task;
      if(task==='reset'){
        for(const el of inputs)el.value=saved[el.dataset.key];
        sync();info('已恢复上次保存的内容。');return;
      }
      const saving=task==='save', overwrite=task==='redo';
      if(overwrite&&!confirm('按合作方提交的原文重新生成三种语言的简介？将替换当前简介草稿，确认保存后才生效。'))return;
      const content=read(), old=button.textContent;
      busy=true;row.classList.add('working');sync();
      for(const el of inputs)el.readOnly=saving;
      button.textContent=saving?'保存中…':'翻译中…';
      info(saving?'正在保存…':'正在生成三语草稿，请稍候。');
      try {
        const result=await api(saving?'intro':'partner-translate',{
          method:'POST',headers:{'content-type':'application/json'},
          body:JSON.stringify({id:data.id,expected:saved,content,overwrite})
        });
        if(saving){
          Object.assign(data,result.content);saved=snapshot(data);
          for(const el of inputs)el.value=saved[el.dataset.key];
          updateSummary();
          info('三语资料已保存。审核状态未改变。');
        }else{
          let applied=0;
          for(const el of inputs){
            const k=el.dataset.key;
            if(result.translated_fields.includes(k)&&el.value.trim()===content[k]){
              el.value=result.content[k];applied++;
            }
          }
          info(applied?'已生成草稿，请核对高亮内容并保存。':result.translated_fields.length?'已保留你刚刚输入的内容。':'三语已齐全，无需补全。');
        }
      }catch(e){info(errors[e]||'操作未完成，请检查网络或登录状态后重试。',true)}
      finally{
        busy=false;row.classList.remove('working');button.textContent=old;
        for(const el of inputs)el.readOnly=false;
        sync();
      }
    };
    sync();
  }
  function warn(){
    const row=document.querySelector('#list .working') || document.querySelector('#list .unsaved');
    if(!row)return true;
    if(row.classList.contains('working')){alert('三语资料正在处理，请稍候。');return false;}
    return confirm('还有未保存的合作方三语资料。放弃这些修改并继续？');
  }
  window.addEventListener('beforeunload',e=>{
    if(document.querySelector('#list .unsaved,#list .working')){e.preventDefault();e.returnValue='';}
  });
  return {panel,bind,badge,warn};
})();
