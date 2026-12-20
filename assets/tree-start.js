/* Start screen for the family tree. Uses only existing GEDCOM person IDs and links. */
(() => {
  'use strict';
  const BOOK_SECTIONS = [
    {id:'I496', roman:'I', title:'Щёлоковы', pages:'13–109', range:'13–109', focus:'От Семёна Трофимовича и ранних поколений до уральского казачества и семейной истории XX века.', names:'Семён Трофимович · Андрей Семёнович · Григорий Исаакович · Сергей Иванович'},
    {id:'I316', roman:'II', title:'Устиновы', pages:'111–153', range:'111–153', focus:'Самарские и Николаевские корни. Здесь же раскрыты линии Толкачёвых и Крятовых.', names:'Михаил Маркович · Григорий Михайлович · Иван Николаевич · Алексей Иванович'},
    {id:'I581', roman:'III', title:'Семёновы', pages:'155–185', range:'155–185', focus:'Порховская земля и история семьи Павла Васильевича Семёнова.', names:'Василий Семёнович · Павел Васильевич · Матрёна Иоакимовна'},
    {id:'I141', roman:'IV', title:'Домнины', pages:'189–213', range:'189–213', focus:'История удельных крестьян сельца Лаврентьевки и нескольких поколений Домниных.', names:'Наум Яковлевич · Алексей Наумович · Иван Алексеевич · Пётр Андреевич'},
    {id:'I39', roman:'V', title:'Неверовы', pages:'215–230', range:'215–230', focus:'Документальная история Неверовых Александровки-Сергеевки и родственные связи с Домниными.', names:'Филипп Сергеевич · Кирилл Филиппович · Павел Кириллович · Ксения Павловна'},
    {id:'I145', roman:'VI', title:'Суровикины', pages:'233–244', range:'233–244', focus:'История рода от Семёна Кирилловича до семейной линии XX века.', names:'Семён Кириллович · Алексей Семёнович · Кузьма Иванович · Нина Кузьминична'},
    {id:'I385', roman:'VII', title:'Алексеевы', pages:'247–256', range:'247–256', focus:'Крестьяне Богородицкой волости Порховского уезда и истоки линии Алексеевых.', names:'Алексей Андреевич · Иоаким Алексеевич · Татьяна Яковлевна'}
  ];
  const BRANCHES = [
    ['Щёлоковы','I378','Раздел I · стр. 13–109'],
    ['Устиновы','I93','Раздел II · стр. 111–153'],
    ['Семёновы','I581','Раздел III · стр. 155–185'],
    ['Домнины','I429','Раздел IV · стр. 189–213'],
    ['Неверовы','I38','Раздел V · стр. 215–230'],
    ['Суровикины','I145','Раздел VI · стр. 233–244'],
    ['Алексеевы','I385','Раздел VII · стр. 247–256'],
    ['Толкачёвы','I436','Самостоятельная семейная ветвь'],
    ['Крятовы','I576','Самостоятельная семейная ветвь · Поволжье / Оренбуржье']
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
    const featuredBox=$('tree-start-featured');
    if(featuredBox) {
      featuredBox.innerHTML=BOOK_SECTIONS.map(x=>'<button type="button" class="tree-start-section-card" data-section-person="'+esc(x.id)+'"><span class="tree-start-section-index">РАЗДЕЛ '+esc(x.roman)+' · СТР. '+esc(x.pages)+'</span><strong>'+esc(x.title)+'</strong><span class="tree-start-section-focus">'+esc(x.focus)+'</span><span class="tree-start-section-names">'+esc(x.names)+'</span><span class="tree-start-section-action">Открыть родословную ветвь ↗</span></button>').join('');
      featuredBox.querySelectorAll('[data-section-person]').forEach(btn=>btn.addEventListener('click',()=>choosePerson(btn.dataset.sectionPerson)));
    }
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
    panel.innerHTML='<div class="tree-start-intro"><div class="tree-start-kicker">Семейная хроника · 648 персон</div><h2 class="tree-start-title">С чего начнём исследование?</h2><p class="tree-start-copy">Выберите человека, которого знаете, или найдите его по имени. После выбора откроется родственная схема: родители, предки, супруги и потомки — в пределах подтверждённых связей семейного древа.</p></div><label class="tree-start-search"><span class="sr-only">Поиск человека в родословной</span><input id="tree-start-search" type="search" autocomplete="off" placeholder="Имя, фамилия или место проживания…"><span id="tree-start-result-count" class="tree-start-note">648 персон в базе</span></label><div id="tree-start-results" class="tree-start-results" aria-live="polite"></div><button id="tree-start-directory-btn" type="button" class="tree-start-more">Открыть полный каталог персон</button><div class="tree-start-section"><div class="tree-start-section-head"><h2>Путеводитель по разделам книги</h2><span class="tree-start-note">Семь разделов · реальные названия и страницы оглавления</span></div><div id="tree-start-featured" class="tree-start-people"></div></div><div class="tree-start-section"><div class="tree-start-section-head"><h2>Исследовать по семейной ветви</h2><span class="tree-start-note">Семейные ветви для самостоятельного поиска</span></div><div id="tree-start-branches" class="tree-start-branches"></div></div>';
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
      const wrapped=function(...args){
        const result=originalSelect.apply(this,args);
        showExplorer();
        requestAnimationFrame(()=>{
          const dossier=$('person-dossier');
          if(!dossier) return;
          dossier.classList.remove('dossier-arrival');
          void dossier.offsetWidth;
          dossier.classList.add('dossier-arrival');
          dossier.scrollIntoView({behavior:'smooth',block:'center'});
          const heading=dossier.querySelector('h2');
          if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});}
        });
        return result;
      };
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