// The dialog is independent of the filtered review queue and its unsaved translations.
(()=>{
  const dialog=$('#partner-order'), list=$('#po-rows'), save=$('#po-save');
  const cancel=$('#po-cancel'), status=$('#po-status'), opener=$('#partner-sort');
  let expected=[], dragging=null, busy=false, reload=false, controller;
  const ids=()=>Array.from(list.children,row=>Number(row.dataset.id));
  const dirty=()=>ids().some((id,i)=>id!==expected[i]);

  function rowHtml(r){
    const name=r.name_zh||r.name_en||r.name_ko||'合作方 #'+r.id;
    const logo=SrySafety.web(r.logo);
    return `<li data-id="${r.id}">
      <span class="po-grip" draggable="true" title="拖动调整位置" aria-hidden="true">⠿</span>
      <span class="po-rank"></span>
      <span class="po-logo">${logo?`<img loading="lazy" draggable="false" alt="" src="${esc(logo)}">`:esc(name.slice(0,1))}</span>
      <strong>${esc(name)}</strong>
      <button data-move="top" aria-label="置顶 ${esc(name)}">置顶</button>
      <button data-move="up" aria-label="上移 ${esc(name)}" title="上移">↑</button>
      <button data-move="down" aria-label="下移 ${esc(name)}" title="下移">↓</button>
    </li>`;
  }
  function sync(){
    [...list.children].forEach((row,i)=>{
      row.querySelector('.po-rank').textContent=i+1;
      row.querySelector('[data-move=top]').disabled=row.querySelector('[data-move=up]').disabled=!i;
      row.querySelector('[data-move=down]').disabled=i===list.children.length-1;
    });
    save.disabled=!dirty();
    status.textContent=!save.disabled?'顺序尚未保存':expected.length?'共 '+expected.length+' 家':'暂无已公开的合作方';
  }
  function retry(msg){
    reload=true;
    list.inert=true;
    status.textContent=msg;
    save.textContent='重新加载';
    save.disabled=false;
  }
  async function read(){
    controller?.abort();
    controller=new AbortController();
    const {signal}=controller;
    reload=false;
    list.inert=false;
    list.replaceChildren();
    save.textContent='保存顺序';
    save.disabled=true;
    status.textContent='正在读取官网顺序…';
    try{
      const {rows}=await api('partners-order',{signal});
      if(signal.aborted)return;
      expected=rows.map(r=>r.id);
      list.innerHTML=rows.map(rowHtml).join('');
      sync();
    }catch{
      if(!signal.aborted)retry('读取失败，请重试');
    }
  }
  opener.onclick=()=>{
    read();
    dialog.showModal();
  };
  cancel.onclick=()=>dialog.close();
  dialog.oncancel=e=>{if(busy)e.preventDefault()};
  dialog.onclose=()=>{controller?.abort();dragging=null};
  window.addEventListener('beforeunload',e=>{
    if(dialog.open && dirty()){e.preventDefault();e.returnValue=''}
  });

  function move(row,target,button){
    if(busy||reload||!target||target===row)return;
    const down=!!(row.compareDocumentPosition(target)&Node.DOCUMENT_POSITION_FOLLOWING);
    target[down?'after':'before'](row);
    sync();
    if(button){
      (button.disabled?row.querySelector('button:not(:disabled)'):button)?.focus({preventScroll:true});
    }
    row.scrollIntoView({block:'nearest'});
  }
  list.onclick=e=>{
    const btn=e.target.closest('[data-move]');
    if(!btn)return;
    const row=btn.closest('li');
    const targets={top:list.firstElementChild,up:row.previousElementSibling,down:row.nextElementSibling};
    move(row,targets[btn.dataset.move],btn);
  };
  function clearTarget(){list.querySelector('.po-target')?.classList.remove('po-target')}
  list.ondragstart=e=>{
    if(!e.target.closest('.po-grip')){e.preventDefault();return}
    dragging=e.target.closest('li');
    dragging.classList.add('po-dragging');
    e.dataTransfer.effectAllowed='move';
    e.dataTransfer.setData('text/plain',dragging.dataset.id);
  };
  list.ondragover=e=>{
    if(!dragging)return;
    e.preventDefault();
    clearTarget();
    const target=e.target.closest('li');
    if(target!==dragging)target?.classList.add('po-target');
  };
  function endDrag(){
    clearTarget();
    dragging?.classList.remove('po-dragging');
    dragging=null;
  }
  list.ondragend=endDrag;
  list.ondrop=e=>{
    if(!dragging)return;
    e.preventDefault();
    move(dragging,e.target.closest('li'));
    endDrag();
  };

  save.onclick=async()=>{
    if(reload)return read();
    if(busy||!dirty())return;
    const order=ids();
    save.disabled=cancel.disabled=list.inert=busy=true;
    status.textContent='正在保存…';
    try{
      await api('partners-order',{method:'POST',headers:{'content-type':'application/json'},
        body:JSON.stringify({expected,ids:order})});
      expected=order;
      dialog.close();
      if(curTab==='verified'){
        // Preserve expanded rows and drafts. Refetch when the review queue is truncated.
        const rows=new Map([...document.querySelectorAll('#list .row')].map(row=>[+row.dataset.id,row]));
        if(!$('#list .unsaved,#list .working') && order.some(id=>!rows.has(id))){
          await load({force:true});
        }else{
          const queue=$('#list');
          for(const id of order.slice().reverse())if(rows.has(id))queue.prepend(rows.get(id));
        }
      }
      $('#load-status').textContent='官网展示顺序已保存';
    }catch(e){
      if(e==='order_changed')retry('名单或顺序已变化，请重新加载后调整');
      else{save.disabled=false;status.textContent='未确认保存结果，请重试或刷新核对'}
    }finally{
      busy=cancel.disabled=false;
      list.inert=reload;
    }
  };
})();
