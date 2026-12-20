/* Start screen for the family tree. Uses only existing GEDCOM person IDs and links. */
(() => {
  'use strict';
  const BOOK_PEOPLE = [
    {id:'I496', chapter:'Раздел I · Щёлоковы', pages:'13–120'},
    {id:'I558', chapter:'Раздел I · Щёлоковы', pages:'13–120'},
    {id:'I572', chapter:'Раздел I · Щёлоковы', pages:'13–120'},
    {id:'I521', chapter:'Раздел I · Щёлоковы', pages:'13–120'},
    {id:'I449', chapter:'Раздел I · Щёлоковы', pages:'13–120'},
    {id:'I471', chapter:'Раздел I · Щёлоковы', pages:'13–120'},
    {id:'I578', chapter:'Раздел I · Щёлоковы', pages:'13–120'},
    {id:'I403', chapter:'Раздел I · Щёлоковы', pages:'13–120'},
    {id:'I316', chapter:'Раздел II · Устиновы', pages:'123–168'},
    {id:'I315', chapter:'Раздел II · Устиновы', pages:'123–168'},
    {id:'I435', chapter:'Раздел II · Устиновы', pages:'123–168'},
    {id:'I444', chapter:'Раздел II · Устиновы', pages:'123–168'},
    {id:'I518', chapter:'Раздел II · Устиновы', pages:'123–168'},
    {id:'I447', chapter:'Раздел IV · Домнины', pages:'207–230'},
    {id:'I129', chapter:'Раздел V · Неверовы', pages:'233–245'}
  ];
  const BRANCHES = [
    ['Щёлоковы','I378','Раздел I · стр. 13–120'],
    ['Устиновы','I93','Раздел II · стр. 123–168'],
    ['Семёновы','I581','Раздел III · стр. 171–204'],
    ['Домнины','I429','Раздел IV · стр. 207–230'],
    ['Неверовы','I38','Раздел V · стр. 233–245'],
    ['Суровикины','I145','Раздел VI · стр. 247–250'],
    ['Алексеевы','I385','Раздел VII · стр. 251–277'],
    ['Толкачёвы','I436','Семейная ветвь']
  ];
  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const people = () => Array.isArray(window.PERSONS) ? window.PERSONS : [];
  const person = id => people().find(p => p.id === id);
  let showAll = false;
  let directoryMode = false;
  let directoryOffset = 0;
  let resultPeople = [];
  function personCard(p, meta='') {
    return '<button type="button" class="tree-start-person" data-person-id="'+esc(p.id)+'"><strong>'+esc(p.name)+'</strong><span>'+esc(p.dates || 'Даты не указаны')+'</span><span>'+esc(p.lineage || 'Семейная линия')+(p.place ? ' · '+esc(p.place) : '')+'</span><small>'+esc(meta || 'Открыть родственную схему')+'</small></button>';
  }
  function renderPeople(list, target, metaFn) {
    if (!target) return;
    target.innerHTML = list.length ? list.map(p=>personCard(p,metaFn ? metaFn(p) : '')).join('') : '<div class="tree-start-empty">По вашему запросу ничего не найдено. Попробуйте другую форму имени или фамилии.</div>';
    target.querySelectorAll('[data-person-id]').forEach(btn=>btn.addEventListener('click',()=>choosePerson(btn.dataset.personId)));
  }
  function choosePerson(id) {
    if (typeof window.selectPerson === 'function') window.selectPerson(id);
    showExplorer();
  }
  function showExplorer() {
    const view=$('view-tree');
    if(view) view.classList.remove('tree-start-mode');
  }
  function showStart() {
    const view=$('view-tree'), panel=$('tree-start-panel');
    if(!view || !panel) return;
    view.classList.add('tree-start-mode');
    const featured=BOOK_PEOPLE.map(x=>({person:person(x.id),meta:x})).filter(x=>x.person);
    renderPeople(featured.map(x=>x.person),$('tree-start-featured'),p=>{
      const x=featured.find(v=>v.person.id===p.id);
      return x ? x.meta.chapter+' · стр. '+x.meta.pages : '';
    });
    const branchBox=$('tree-start-branches');
    if(branchBox) branchBox.innerHTML=BRANCHES.map(([name,id,desc])=>'<button type="button" class="tree-start-branch" data-branch="'+esc(name)+'"><strong>'+esc(name)+'</strong><span>'+esc(desc)+'</span><span>Исследовать ветвь ↗</span></button>').join('');
    branchBox?.querySelectorAll('[data-branch]').forEach(btn=>btn.addEventListener('click',()=>{
      if(typeof window.openTreeByLineage==='function') window.openTreeByLineage(null,btn.dataset.branch);
      showExplorer();
    }));
    updateSearch('');
  }
  function showDirectory() {
    directoryMode = true; directoryOffset = 0;
    const all = people().slice().sort((a,b)=>(a.surname||'').localeCompare(b.surname||'','ru') || (a.name||'').localeCompare(b.name||'','ru'));
    const target=$('tree-start-results'), count=$('tree-start-result-count');
    if(count) count.textContent='Все персоны: '+all.length;
    renderPeople(all.slice(0,24),target);
    let more=$('tree-start-more');
    if(all.length>24){
      if(!more){more=document.createElement('button');more.id='tree-start-more';more.className='tree-start-more';more.type='button';target.after(more);}
      more.textContent='Показать ещё 24 персоны'; more.hidden=false;
      more.onclick=()=>{directoryOffset+=24;renderPeople(all.slice(0,directoryOffset+24),target);more.hidden=directoryOffset+24>=all.length;more.textContent='Показать ещё 24 персоны';};
    } else if(more) more.hidden=true;
  }
  function updateSearch(q) {
    const query=q.trim().toLocaleLowerCase('ru').replace(/ё/g,'е');
    const target=$('tree-start-results'), count=$('tree-start-result-count');
    if(!target) return;
    if(!query){target.innerHTML='<div class="tree-start-empty">Введите имя, фамилию или населённый пункт, чтобы найти человека во всей базе родословной.</div>';if(count)count.textContent='648 персон в базе';return;}
    const words=query.split(/\s+/).filter(Boolean);
    resultPeople=people().filter(p=>{
      const hay=[p.name,p.surname,p.given,p.lineage,p.place,p.bio,p.gedcom].join(' ').toLocaleLowerCase('ru').replace(/ё/g,'е');
      return words.every(w=>hay.includes(w));
    }).sort((a,b)=>(a.surname||'').localeCompare(b.surname||'','ru') || (a.name||'').localeCompare(b.name||'','ru'));
    if(count)count.textContent='Найдено: '+resultPeople.length;
    const shown=showAll?resultPeople:resultPeople.slice(0,12);
    renderPeople(shown,target);
    let more=$('tree-start-more');
    if(resultPeople.length>12){
      if(!more){more=document.createElement('button');more.id='tree-start-more';more.className='tree-start-more';more.type='button';target.after(more);}
      more.textContent=showAll?'Свернуть список':'Показать все результаты ('+resultPeople.length+')';
      more.onclick=()=>{showAll=!showAll;updateSearch(q);};
      more.hidden=false;
    }else if(more){more.hidden=true;}
  }
  function init() {
    const view=$('view-tree'), heading=view?.querySelector('.section-title-rule');
    if(!view || !heading || $('tree-start-panel')) return;
    const panel=document.createElement('section');
    panel.id='tree-start-panel';
    panel.innerHTML='<div class="tree-start-intro"><div class="tree-start-kicker">Семейная хроника · 648 персон</div><h2 class="tree-start-title">С чего начнём исследование?</h2><p class="tree-start-copy">Выберите человека, которого знаете, или найдите его по имени. После выбора откроется родственная схема: родители, предки, супруги и потомки — в пределах подтверждённых связей семейного древа.</p></div><label class="tree-start-search"><span class="sr-only">Поиск человека в родословной</span><input id="tree-start-search" type="search" autocomplete="off" placeholder="Имя, фамилия или место проживания…"><span id="tree-start-result-count" class="tree-start-note">648 персон в базе</span></label><div id="tree-start-results" class="tree-start-results" aria-live="polite"></div><button id="tree-start-directory-btn" type="button" class="tree-start-more">Открыть полный каталог персон</button><div class="tree-start-section"><div class="tree-start-section-head"><h2>Персоны, названные в оглавлении книги</h2><span class="tree-start-note">Список по разделам и страницам печатного издания</span></div><div id="tree-start-featured" class="tree-start-people"></div></div><div class="tree-start-section"><div class="tree-start-section-head"><h2>Исследовать по семейной ветви</h2><span class="tree-start-note">Восемь направлений семейной хроники</span></div><div id="tree-start-branches" class="tree-start-branches"></div></div>';
    heading.after(panel);
    $('tree-start-search').addEventListener('input',e=>{showAll=false;directoryMode=false;$('tree-start-more')?.remove();updateSearch(e.target.value);});
    $('tree-start-directory-btn').addEventListener('click',()=>showDirectory());
    const originalNavigate=window.navigateTo;
    if(typeof originalNavigate==='function' && !originalNavigate.__treeStartWrapped){
      const wrapped=function(...args){
        let route=args[0], forwarded=args;
        if(typeof route==='string'){forwarded=[null,route,...args.slice(1)];}
        const result=originalNavigate.apply(this,forwarded);
        if((typeof route==='string'?route:args[1])==='tree') showStart();
        return result;
      };
      wrapped.__treeStartWrapped=true;window.navigateTo=wrapped;
    }
    const originalSelect=window.selectPerson;
    if(typeof originalSelect==='function' && !originalSelect.__treeStartWrapped){
      const wrapped=function(...args){const result=originalSelect.apply(this,args);showExplorer();return result;};
      wrapped.__treeStartWrapped=true;window.selectPerson=wrapped;
    }
    const originalBranch=window.openTreeByLineage;
    if(typeof originalBranch==='function' && !originalBranch.__treeStartWrapped){
      const wrapped=function(...args){const result=originalBranch.apply(this,args);showExplorer();return result;};
      wrapped.__treeStartWrapped=true;window.openTreeByLineage=wrapped;
    }
    if(view.classList.contains('active') || /\/tree\/?$/.test(location.pathname)) showStart();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();