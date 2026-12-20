/* NASHI-KORNI.RU APP ENGINE v34 */


    // =========================================================================
    // ДАННЫЕ ПРОЕКТА (100% на основе источников GEDCOM и семейной хроники)
    // =========================================================================

    const ROUTE_META = {
      home: { path: 'Главная', subtitle: 'Главная страница семейной хроники' },
      tree: { path: 'Родословная', subtitle: 'Интерактивное родословное древо 8 родов (648 предков)' },
      gallery: { path: 'Фотогалерея', subtitle: 'Архив оцифрованных семейных снимков' },
      maps: { path: 'Карты родов', subtitle: 'География проживания и миграции предков' },
      archive: { path: 'Архив семьи', subtitle: 'Первичные документы и материалы' },
      book: { path: 'Семейная книга', subtitle: 'Печатное издание монографии' }
    };

    

// PERSONS loaded from app-data.js



    let state = {
      route: 'home',
      selectedPersonId: 'I378',
      savedPersonIds: [],
      galleryFilter: 'all',
      archiveTab: 'revisions',
      bookTab: 'summary',
      treePageSize: 24,
      treeCurrentPage: 1,
      treeDisplayMode: 'book'
    };

    
    function filterByChapter(lin, btnEl) {
      const tabs = document.querySelectorAll('[data-chapter]');
      tabs.forEach(t => t.classList.remove('active'));
      if (btnEl) {
        btnEl.classList.add('active');
      } else {
        const match = document.querySelector(`[data-chapter="${lin}"]`);
        if (match) match.classList.add('active');
      }

      const sel = document.getElementById('tree-lineage');
      if (sel) {
        sel.value = lin;
      }

      if (lin !== 'all') {
        const lineageKeyPersons = {
          'Щёлоковы': 'I378',
          'Устиновы': 'I93',
          'Семёновы': 'I581',
          'Домнины': 'I429',
          'Неверовы': 'I38',
          'Алексеевы': 'I385',
          'Толкачёвы': 'I436',
          'Суровикины': 'I145'
        };
        const targetId = lineageKeyPersons[lin];
        if (targetId) {
          const targetPerson = PERSONS.find(p => p.id === targetId);
          if (targetPerson) {
            state.selectedPersonId = targetId;
            renderDynamicTree(targetPerson);
            renderDossier(targetPerson);
          }
        }
      }

      filterPersons();
    }


    function setTreeDisplayMode(mode) {
      state.treeDisplayMode = mode;
      state.treeCurrentPage = 1;

      const btnBook = document.getElementById('btn-mode-book');
      const btnAll = document.getElementById('btn-mode-all');

      if (btnBook && btnAll) {
        if (mode === 'book') {
          btnBook.classList.add('active');
          btnBook.style.background = 'var(--primary-container)';
          btnBook.style.color = 'var(--primary)';
          btnBook.style.border = '2px solid var(--primary)';

          btnAll.classList.remove('active');
          btnAll.style.background = 'var(--surface-container-low)';
          btnAll.style.color = 'var(--on-surface)';
          btnAll.style.border = '1px solid var(--outline)';
        } else {
          btnAll.classList.add('active');
          btnAll.style.background = 'var(--primary-container)';
          btnAll.style.color = 'var(--primary)';
          btnAll.style.border = '2px solid var(--primary)';

          btnBook.classList.remove('active');
          btnBook.style.background = 'var(--surface-container-low)';
          btnBook.style.color = 'var(--on-surface)';
          btnBook.style.border = '1px solid var(--outline)';
        }
      }

      filterPersons();
    }

    function detectRouteFromURL() {
      const path = window.location.pathname.toLowerCase();
      if (path.includes('/tree')) return 'tree';
      if (path.includes('/gallery')) return 'gallery';
      if (path.includes('/archive')) return 'archive';
      if (path.includes('/maps')) return 'maps';
      if (path.includes('/book')) return 'book';
      return 'home';
    }

    function navigateTo(evt, route, subTab, skipPush) {
      if (evt && evt.type === 'click') {
        if (evt.ctrlKey || evt.metaKey || evt.shiftKey || evt.button !== 0) {
          return;
        }
        evt.preventDefault();
      }

      if (!ROUTE_META[route]) route = 'home';
      state.route = route;

      if (route === 'archive' && subTab) {
        state.archiveTab = subTab;
      }

      applyRouteView();
      
      if (!skipPush) {
        const targetPath = getRouteURL(route);
        try {
          window.history.pushState({ route: route }, '', targetPath);
        } catch(e) {}
      }

      persistAppState();
      closeMobileNav();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function getRouteURL(route) {
      const path = window.location.pathname;
      const match = path.match(/^(.*?)(?:\/(?:tree|gallery|maps|archive|book))?\/?$/i);
      const base = match ? match[1] : '';
      if (route === 'home') {
        return base ? base + '/' : '/';
      }
      return (base ? base : '') + '/' + route + '/';
    }

    window.addEventListener('popstate', (e) => {
      const route = (e.state && e.state.route) ? e.state.route : detectRouteFromURL();
      navigateTo(null, route, null, true);
    });

    function applyRouteView() {
      const panels = document.querySelectorAll('.view-panel');
      panels.forEach(p => p.classList.remove('active'));
      const target = document.getElementById('view-' + state.route);
      if (target) target.classList.add('active');

      const navItems = document.querySelectorAll('.primary-nav .nav-item');
      navItems.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.route === state.route);
      });

      const meta = ROUTE_META[state.route];
      const pathEl = document.getElementById('current-route-path');
      const subEl = document.getElementById('current-route-subtitle');
      if (pathEl && meta) pathEl.textContent = meta.path;
      if (subEl && meta) subEl.textContent = meta.subtitle;

      if (state.route === 'archive') {
        const archBtn = document.querySelector(`[data-arch="${state.archiveTab}"]`);
        if (typeof switchArchiveTab === 'function') switchArchiveTab(state.archiveTab, archBtn, true);
      }
      if (state.route === 'gallery') {
        if (typeof filterGallery === 'function') filterGallery(state.galleryFilter);
      }
      if (state.route === 'maps') {
        if (typeof initLeafletMap === 'function') initLeafletMap();
        if (typeof filterMapPoints === 'function') filterMapPoints(state.mapFilter || 'all');
      }
      if (state.route === 'book') {
        if (typeof switchBookTab === 'function') switchBookTab(state.bookTab);
      }
    }

    function toggleMobileNav() {
      const nav = document.getElementById('primary-nav');
      const btn = document.getElementById('nav-toggle-btn');
      if (!nav || !btn) return;
      const isOpen = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    }

    function closeMobileNav() {
      const nav = document.getElementById('primary-nav');
      const btn = document.getElementById('nav-toggle-btn');
      if (nav) nav.classList.remove('open');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    }

    function openTreeByLineage(evt, lineage) {
      const chTabs = document.querySelectorAll('[data-chapter]');
      chTabs.forEach(t => t.classList.toggle('active', t.dataset.chapter === lineage));

      if (evt && evt.type === 'click') {
        if (evt.ctrlKey || evt.metaKey || evt.shiftKey || evt.button !== 0) {
          return;
        }
        evt.preventDefault();
      }

      const lineageKeyPersons = {
        'Щёлоковы': 'I378',
        'Устиновы': 'I93',
        'Семёновы': 'I581',
        'Домнины': 'I429',
        'Неверовы': 'I38',
        'Алексеевы': 'I385',
        'Толкачёвы': 'I436',
        'Суровикины': 'I145'
      };

      navigateTo(null, 'tree');

      const sel = document.getElementById('tree-lineage');
      if (sel) {
        sel.value = lineage;
      }

      const targetId = lineageKeyPersons[lineage];
      if (targetId) {
        const targetPerson = PERSONS.find(p => p.id === targetId);
        if (targetPerson) {
          state.selectedPersonId = targetId;
          renderDynamicTree(targetPerson);
          renderDossier(targetPerson);
        }
      }

      filterPersons();

      const treeView = document.getElementById('view-tree');
      if (treeView) {
        treeView.scrollIntoView({ behavior: 'smooth' });
      }
    }

    function selectPerson(id) {
      const p = PERSONS.find(item => item.id === id);
      if (!p) return;
      state.selectedPersonId = id;
      renderDynamicTree(p);
      renderDossier(p);
      filterPersons(true);
      persistAppState();
    }
      try { syncTreeCanvasInnerHTML(); } catch(e) {}

    
    // =========================================================================
    // ИНТЕРАКТИВНОЕ МАСШТАБИРУЕМОЕ ДРЕВО (ZOOM & PAN CANVAS)
    // =========================================================================
    let treeState = {
      zoom: 1.0,
      minZoom: 0.3,
      maxZoom: 2.2,
      panX: 0,
      panY: 0,
      isPanning: false,
      startX: 0,
      startY: 0,
      generations: 3
    };

    function zoomTree(delta) {
      treeState.zoom = Math.min(treeState.maxZoom, Math.max(treeState.minZoom, treeState.zoom + delta));
      updateTreeCanvasTransform();
    }

    function resetTreeZoom() {
      treeState.zoom = 1.0;
      treeState.panX = 0;
      treeState.panY = 0;
      updateTreeCanvasTransform();
    }

    function setTreeGenerations(gen, btn) {
      treeState.generations = gen;
      if (btn) {
        const tabs = document.querySelectorAll('[data-generations]');
        tabs.forEach(t => t.classList.toggle('active', t === btn));
      }
      const p = PERSONS.find(item => item.id === state.selectedPersonId) || PERSONS[0];
      if (p) renderDynamicTree(p);
    }

    function updateTreeCanvasTransform() {
      const canvas = document.getElementById('dynamic-tree-canvas');
      const label = document.getElementById('tree-zoom-level');
      if (canvas) {
        canvas.style.transform = `translate(calc(-50% + ${treeState.panX}px), calc(-50% + ${treeState.panY}px)) scale(${treeState.zoom})`;
      }
      if (label) {
        label.textContent = `${Math.round(treeState.zoom * 100)}%`;
      }
    }

    function startTreePan(e) {
      if (e.target.closest('.tree-node-btn') || e.target.closest('button')) return;
      treeState.isPanning = true;
      treeState.startX = e.clientX - treeState.panX;
      treeState.startY = e.clientY - treeState.panY;
      const container = document.getElementById('tree-viewport-container');
      if (container) container.style.cursor = 'grabbing';
    }

    function doTreePan(e) {
      if (!treeState.isPanning) return;
      treeState.panX = e.clientX - treeState.startX;
      treeState.panY = e.clientY - treeState.startY;
      updateTreeCanvasTransform();
    }

    function endTreePan() {
      treeState.isPanning = false;
      const container = document.getElementById('tree-viewport-container');
      if (container) container.style.cursor = 'grab';
    }

    function handleTreeWheel(e) {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.08 : -0.08;
      zoomTree(delta);
    }


    
    function switchHomeTreeLineage(lin, btn) {
      const btns = document.querySelectorAll('.lineage-tab-btn');
      btns.forEach(b => b.classList.remove('active'));
      if (btn) btn.classList.add('active');

      const lineageKeyPersons = {
        'Щёлоковы': 'I378',
        'Устиновы': 'I93',
        'Семёновы': 'I581',
        'Домнины': 'I429',
        'Неверовы': 'I38',
        'Алексеевы': 'I385',
        'Толкачёвы': 'I436',
        'Суровикины': 'I145'
      };

      const targetId = lineageKeyPersons[lin] || 'I378';
      const person = PERSONS.find(p => p.id === targetId);
      if (person) {
        state.selectedPersonId = targetId;
        renderDynamicTree(person);
        renderDossier(person);
      }
    }

    function handleHomeTreeSearch(q) {
      const dropdown = document.getElementById('home-search-dropdown');
      if (!dropdown) return;

      const query = (q || '').trim().toLowerCase();
      if (query.length < 2) {
        dropdown.style.display = 'none';
        dropdown.innerHTML = '';
        return;
      }

      const words = query.replace(/ё/g, 'е').split(/\s+/).filter(Boolean);
      const matches = PERSONS.filter(p => {
        const hay = (p.name + ' ' + p.dates + ' ' + p.place + ' ' + p.lineage + ' ' + p.role).toLowerCase().replace(/ё/g, 'е');
        return words.every(w => hay.includes(w));
      }).slice(0, 10);

      if (matches.length === 0) {
        dropdown.style.display = 'block';
        dropdown.innerHTML = '<div style="padding:12px;text-align:center;color:var(--muted);font-size:0.9rem;">Предков по заданным буквам не найдено</div>';
        return;
      }

      dropdown.style.display = 'block';
      dropdown.innerHTML = matches.map(p => '<div class="search-result-item" onclick="selectHomeSearchResult('' + p.id + '')"><div style="font-weight:700;color:var(--primary);font-size:0.95rem;">👤 ' + p.name + '</div><div style="font-size:0.8rem;color:var(--muted);">' + p.lineage + ' · ' + p.dates + ' · ' + p.place + '</div></div>').join('');
    }

    function selectHomeSearchResult(id) {
      const dropdown = document.getElementById('home-search-dropdown');
      if (dropdown) dropdown.style.display = 'none';

      const searchInput = document.getElementById('home-tree-search');
      const p = PERSONS.find(x => x.id === id);
      if (p && searchInput) searchInput.value = p.name;

      selectPerson(id);

      const treeBox = document.querySelector('.home-tree-showcase-box');
      if (treeBox) treeBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function syncTreeCanvasInnerHTML() {
      const mainCanvas = document.getElementById('dynamic-tree-canvas');
      const homeCanvas = document.getElementById('home-tree-canvas');
      if (mainCanvas && homeCanvas && mainCanvas !== homeCanvas) {
        homeCanvas.innerHTML = mainCanvas.innerHTML;
      }
    }
    

function renderDynamicTree(p) {
      const canvas = document.getElementById('dynamic-tree-canvas');
      if (!canvas) return;

      const parentObjs = (p.parents || []).map(rid => PERSONS.find(x => x.id === rid)).filter(Boolean);
      const spouseObjs = (p.spouses || []).map(rid => PERSONS.find(x => x.id === rid)).filter(Boolean);
      const childObjs = (p.children || []).map(rid => PERSONS.find(x => x.id === rid)).filter(Boolean);

      let grandParentObjs = [];
      if (treeState.generations === 5 || treeState.generations === 'all') {
        parentObjs.forEach(par => {
          (par.parents || []).forEach(gId => {
            const gp = PERSONS.find(x => x.id === gId);
            if (gp && !grandParentObjs.some(x => x.id === gp.id)) grandParentObjs.push(gp);
          });
        });
      }

      const renderNodeCard = (person, roleLabel, isCenter) => {
        if (!person) return '';
        const bg = isCenter ? 'var(--primary-container)' : 'var(--surface-container-low)';
        const border = isCenter ? '2px solid var(--primary)' : '1px solid var(--outline)';
        const textColor = isCenter ? 'var(--primary)' : 'var(--on-surface)';
        const star = person.isBookMain ? '<span style="color:var(--primary);margin-left:4px;" title="Герой книги">🌟</span>' : '';
        return `
          <div class="tree-node-btn" onclick="selectPerson('${person.id}')" style="background:${bg};border:${border};padding:var(--space-sm) var(--space-md);min-width:180px;max-width:240px;text-align:center;box-shadow:0 2px 6px rgba(0,0,0,0.06);cursor:pointer;border-radius:var(--rounded);transition:transform 0.15s ease, box-shadow 0.15s ease;">
            <div class="label-voice" style="font-size:0.7rem;color:var(--secondary);margin-bottom:2px;">${roleLabel}</div>
            <strong style="display:block;font-size:0.95rem;color:${textColor};line-height:1.2;">${person.name}${star}</strong>
            <span class="muted" style="font-size:0.75rem;display:block;margin-top:2px;">${person.years || ''}</span>
          </div>
        `;
      };

      let grandParentsHtml = '';
      if (grandParentObjs.length > 0) {
        grandParentsHtml = `
          <div style="display:flex;gap:var(--space-sm);justify-content:center;flex-wrap:wrap;margin-bottom:var(--space-md);">
            ${grandParentObjs.map(gp => renderNodeCard(gp, 'Дедушка / Бабушка', false)).join('')}
          </div>
          <div style="width:2px;height:16px;background:var(--outline);margin:0 auto var(--space-md);"></div>
        `;
      }

      const parentsHtml = parentObjs.length ? parentObjs.map(parent => renderNodeCard(parent, 'Родитель', false)).join('') : '<div class="muted" style="font-size:0.8rem;padding:8px;">[Предки предыдущих поколений]</div>';
      const spousesHtml = spouseObjs.length ? spouseObjs.map(sp => renderNodeCard(sp, 'Супруг(а)', false)).join('') : '';
      const childrenHtml = childObjs.length ? childObjs.map(ch => renderNodeCard(ch, 'Ребёнок', false)).join('') : '<div class="muted" style="font-size:0.8rem;padding:8px;">[Нет сведений о детях]</div>';

      canvas.innerHTML = `
        ${grandParentsHtml}
        <div style="display:flex;gap:var(--space-md);justify-content:center;flex-wrap:wrap;margin-bottom:var(--space-md);">
          ${parentsHtml}
        </div>

        <div style="width:2px;height:24px;background:var(--primary);margin:0 auto;"></div>

        <div style="display:flex;gap:var(--space-md);align-items:center;justify-content:center;flex-wrap:wrap;margin:var(--space-sm) 0 var(--space-md);padding:var(--space-sm);background:rgba(107,29,47,0.04);border:1px dashed var(--primary);border-radius:var(--rounded);">
          ${renderNodeCard(p, '🎯 ВЫБРАННЫЙ ПРЕДОК', true)}
          ${spousesHtml}
        </div>

        <div style="width:2px;height:24px;background:var(--primary);margin:0 auto;"></div>

        <div style="display:flex;gap:var(--space-md);justify-content:center;flex-wrap:wrap;margin-top:var(--space-md);">
          ${childrenHtml}
        </div>
      `;
    }

    function filterPersons(keepPage) {
      const searchEl = document.getElementById('tree-search');
      const lineageEl = document.getElementById('tree-lineage');
      const eraEl = document.getElementById('tree-era');
      const sexEl = document.getElementById('tree-sex');
      const grid = document.getElementById('ancestor-grid');
      const countEl = document.getElementById('persons-count');
      const shownEl = document.getElementById('persons-shown');
      const totalEl = document.getElementById('persons-total');
      const paginBtn = document.getElementById('pagination-container');

      if (!grid) return;
      if (!keepPage) state.treeCurrentPage = 1;

      const q = (searchEl ? searchEl.value : '').trim().toLowerCase();
      const lin = lineageEl ? lineageEl.value : 'all';
      const era = eraEl ? eraEl.value : 'all';
      const sex = sexEl ? sexEl.value : 'all';

      // Build person-photo map
      const personPhotoMap = {};
      if (typeof PHOTOS !== 'undefined' && Array.isArray(PHOTOS)) {
        PHOTOS.forEach(ph => {
          if (ph.imgFront && Array.isArray(ph.personIds)) {
            ph.personIds.forEach(pid => {
              if (!personPhotoMap[pid]) personPhotoMap[pid] = ph.imgFront;
            });
          }
        });
      }

      const filtered = PERSONS.filter(p => {
        if (state.treeDisplayMode === 'book' && !p.isBookMain) return false;
        if (lin !== 'all' && p.lineage !== lin) return false;
        if (era !== 'all' && p.era !== era) return false;
        if (sex !== 'all' && p.sex !== sex) return false;
        if (q) {
          const words = q.replace(/ё/g, 'е').split(/\s+/).filter(Boolean);
          const hay = `${p.name} ${p.place} ${p.role} ${p.bio} ${p.gedcom}`.toLowerCase().replace(/ё/g, 'е');
          if (!words.every(w => hay.includes(w))) return false;
        }
        return true;
      });

      const totalCount = filtered.length;
      if (countEl) countEl.textContent = String(totalCount);
      if (totalEl) totalEl.textContent = String(totalCount);

      if (totalCount === 0) {
        grid.innerHTML = `
          <div class="gilt-frame" style="grid-column:1 / -1;text-align:center;">
            <h3>Записей по заданным условиям не найдено</h3>
            <p class="muted" style="margin-inline:auto;margin-top:var(--space-xs);">Попробуйте очистить строку поиска, сменить режим просмотра или выбрать «Все роды».</p>
            <button type="button" class="btn btn-secondary" style="margin-top:var(--space-md);" onclick="resetTreeFilters()">Сбросить фильтры</button>
          </div>`;
        if (paginBtn) paginBtn.style.display = 'none';
        return;
      }

      // If shuffle / featured mode active
      let displayItems = filtered;
      if (state.treeShuffleSeed && !q && lin === 'all' && era === 'all' && sex === 'all' && state.treeDisplayMode === 'featured') {
        displayItems = state.treeShuffledList || filtered.slice(0, 15);
      } else {
        const currentLimit = state.treeCurrentPage * state.treePageSize;
        displayItems = filtered.slice(0, currentLimit);
      }

      if (shownEl) shownEl.textContent = String(displayItems.length);

      grid.innerHTML = displayItems.map(p => {
        const isSelected = p.id === state.selectedPersonId;
        const photoPath = personPhotoMap[p.id] ? getAssetPath(personPhotoMap[p.id]) : '';
        const photoBadge = photoPath ? `<div style="width:48px;height:48px;border-radius:50%;overflow:hidden;border:2px solid var(--primary);flex-shrink:0;background:var(--surface-container);display:flex;align-items:center;justify-content:center;"><img src="${photoPath}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none';"></div>` : `<div style="width:48px;height:48px;border-radius:50%;border:1px dashed var(--outline);flex-shrink:0;background:var(--surface-container);display:flex;align-items:center;justify-content:center;font-size:1.2rem;color:var(--primary);">👤</div>`;
        
        const bookBadge = p.isBookMain ? `<span class="tag" style="background:var(--primary-container);color:var(--primary);border:1px solid var(--primary);font-size:0.7rem;margin-left:auto;">🌟 Герой книги</span>` : '';
        const roleText = p.role ? `<div class="role" style="font-size:0.825rem;color:var(--primary);font-weight:600;margin-top:2px;">${p.role}</div>` : '';
        const bioSnippet = p.bio ? `<p class="muted" style="font-size:0.8rem;line-height:1.3;margin-top:4px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${p.bio}</p>` : '';

        return `
          <button type="button" class="person-card ${isSelected ? 'selected' : ''}" onclick="selectPerson('${p.id}')" style="display:flex;flex-direction:column;gap:8px;text-align:left;padding:var(--space-md);background:var(--surface-container-low);border:1px solid var(--outline-variant);border-radius:var(--rounded);cursor:pointer;transition:transform 0.15s ease, box-shadow 0.15s ease;">
            <div style="display:flex;align-items:center;gap:12px;width:100%;">
              ${photoBadge}
              <div style="flex:1;min-width:0;">
                <div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;">
                  <span class="tag" style="font-size:0.7rem;">${p.lineage}</span>
                  ${bookBadge}
                </div>
                <h3 style="font-family:var(--font-headline);font-size:1.05rem;margin:4px 0 2px 0;color:var(--on-surface);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.name}</h3>
                <div class="dates" style="font-size:0.8rem;color:var(--muted);">${p.dates || 'Семейная хроника'}</div>
              </div>
            </div>
            ${roleText}
            ${p.place ? `<div class="place" style="font-size:0.8rem;color:var(--muted);">📍 ${p.place}</div>` : ''}
            ${bioSnippet}
            <div style="display:flex;gap:6px;margin-top:auto;padding-top:4px;">
              <span class="tag" style="font-size:0.725rem;background:var(--primary);color:#fff;border:none;">🌳 В Древо</span>
              ${photoPath ? `<span class="tag" style="font-size:0.725rem;background:var(--surface-container);color:var(--primary);border:1px solid var(--primary);">📸 Есть фото</span>` : ''}
            </div>
          </button>`;
      }).join('');

      if (paginBtn) {
        paginBtn.style.display = (state.treeDisplayMode !== 'featured' && visiblePersons.length < totalCount) ? 'block' : 'none';
      }
    }

    function shuffleFeaturedPersons() {
      // Pick 15 random persons with rich bio or photos
      const personPhotoMap = {};
      if (typeof PHOTOS !== 'undefined' && Array.isArray(PHOTOS)) {
        PHOTOS.forEach(ph => {
          if (ph.imgFront && Array.isArray(ph.personIds)) {
            ph.personIds.forEach(pid => { personPhotoMap[pid] = ph.imgFront; });
          }
        });
      }

      const pool = PERSONS.filter(p => p.isBookMain && (personPhotoMap[p.id] || (p.role && p.role.length > 5) || (p.bio && p.bio.length > 15)));
      const shuffled = [...pool].sort(() => 0.5 - Math.random());
      state.treeShuffledList = shuffled.slice(0, 15);
      state.treeShuffleSeed = Date.now();
      state.treeDisplayMode = 'featured';

      const btnFeat = document.getElementById('btn-mode-featured');
      const btnBook = document.getElementById('btn-mode-book');
      const btnAll = document.getElementById('btn-mode-all');

      if (btnFeat) btnFeat.classList.add('active');
      if (btnBook) btnBook.classList.remove('active');
      if (btnAll) btnAll.classList.remove('active');

      filterPersons();
    }

    function loadMorePersons() {
      state.treeCurrentPage += 1;
      filterPersons(true);
    }

    function resetTreeFilters() {
      const searchEl = document.getElementById('tree-search');
      const lineageEl = document.getElementById('tree-lineage');
      const eraEl = document.getElementById('tree-era');
      const sexEl = document.getElementById('tree-sex');

      if (searchEl) searchEl.value = '';
      if (lineageEl) lineageEl.value = 'all';
      if (eraEl) eraEl.value = 'all';
      if (sexEl) sexEl.value = 'all';

      state.treeCurrentPage = 1;
      filterPersons();
    }

    function renderDossier(p) {
      const panel = document.getElementById('person-dossier');
      if (!panel) return;
      const isSaved = state.savedPersonIds.includes(p.id);

      const relButtons = (p.relations || [])
        .map(rid => PERSONS.find(item => item.id === rid))
        .filter(Boolean)
        .map(rel => `<button type="button" class="rel-chip" onclick="selectPerson('${rel.id}')">${rel.name}</button>`)
        .join('');

      const parentButtons = (p.parents || [])
        .map(rid => PERSONS.find(item => item.id === rid))
        .filter(Boolean)
        .map(rel => `<button type="button" class="rel-chip" onclick="selectPerson('${rel.id}')">Отец/Мать: ${rel.name}</button>`)
        .join('');

      const spouseButtons = (p.spouses || [])
        .map(rid => PERSONS.find(item => item.id === rid))
        .filter(Boolean)
        .map(rel => `<button type="button" class="rel-chip" onclick="selectPerson('${rel.id}')">Супруг(а): ${rel.name}</button>`)
        .join('');

      const childButtons = (p.children || [])
        .map(rid => PERSONS.find(item => item.id === rid))
        .filter(Boolean)
        .map(rel => `<button type="button" class="rel-chip" onclick="selectPerson('${rel.id}')">Потомок: ${rel.name}</button>`)
        .join('');

      const bookBox = p.isBookMain ? `
        <div style="background:var(--surface-container-low);border-left:3px solid var(--primary);padding:var(--space-sm) var(--space-md);margin-bottom:var(--space-md);border-radius:0 var(--rounded) var(--rounded) 0;">
          <strong style="color:var(--primary);font-size:0.9rem;">📖 Фигурирует в монографии «Сквозь века и судьбы»:</strong>
          <p style="margin:2px 0 0 0;font-size:0.875rem;">Страницы в печатном издании: <strong>${p.bookPages || 'Основные главы книги'}</strong></p>
        </div>` : '';

      panel.innerHTML = `
        <div class="dossier-head">
          <div>
            <span class="label-voice">${p.lineage} · Эпоха ${p.era}</span>
            <h2 style="margin-top:var(--space-xs);">${p.name}</h2>
          </div>
          <button type="button" class="bookmark-btn ${isSaved ? 'saved' : ''}" onclick="toggleSavePerson('${p.id}')" aria-label="Сохранить карточку">
            ${isSaved ? '★ В закладках' : '☆ Сохранить'}
          </button>
        </div>

        ${bookBox}

        <dl class="dossier-meta">
          <div>
            <dt>Годы жизни / упоминания</dt>
            <dd>${p.dates}</dd>
          </div>
          <div>
            <dt>Основное место</dt>
            <dd>${p.place}</dd>
          </div>
          <div>
            <dt>Идентификатор GEDCOM</dt>
            <dd><code>${p.gedcom}</code></dd>
          </div>
        </dl>

        ${p.bio ? `<div class="dossier-bio"><h3>Архивные выписки и заметки</h3><p>${p.bio}</p></div>` : ''}

        <div style="margin-top:var(--space-md);">
          <h3 style="font-size:0.95rem;margin-bottom:var(--space-xs);">Прямые генеалогические связи:</h3>
          <div style="display:flex;flex-wrap:wrap;gap:var(--space-xs);">
            ${parentButtons}
            ${spouseButtons}
            ${childButtons}
            ${relButtons}
          </div>
        </div>`;
    }

    function toggleSavePerson(id) {
      const idx = state.savedPersonIds.indexOf(id);
      if (idx === -1) {
        state.savedPersonIds.push(id);
      } else {
        state.savedPersonIds.splice(idx, 1);
      }
      const current = PERSONS.find(p => p.id === state.selectedPersonId);
      if (current) renderDossier(current);
      filterPersons(true);
      renderSavedList();
      persistAppState();
    }
      try { syncTreeCanvasInnerHTML(); } catch(e) {}

    function toggleSavedDrawer() {
      const drawer = document.getElementById('saved-drawer');
      if (drawer) drawer.classList.toggle('open');
    }

    function renderSavedList() {
      const listEl = document.getElementById('saved-list');
      const badge = document.getElementById('saved-count');
      if (badge) badge.textContent = String(state.savedPersonIds.length);

      if (!listEl) return;

      if (state.savedPersonIds.length === 0) {
        listEl.innerHTML = `<p class="muted">Пока нет сохранённых карточек. Нажмите «Сохранить» в карточке любого предка.</p>`;
        return;
      }

      listEl.innerHTML = state.savedPersonIds
        .map(id => PERSONS.find(p => p.id === id))
        .filter(Boolean)
        .map(p => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:var(--space-xs) 0;border-bottom:1px solid var(--outline-variant);">
            <button type="button" style="background:none;border:none;padding:0;text-align:left;cursor:pointer;font-family:inherit;" onclick="selectPerson('${p.id}')">
              <strong>${p.name}</strong>
              <div style="font-size:0.8rem;" class="muted">${p.dates}</div>
            </button>
            <button type="button" style="background:none;border:none;cursor:pointer;color:var(--oxblood);" onclick="toggleSavePerson('${p.id}')">✕</button>
          </div>
        `).join('');
    }

    function persistAppState() {
      try {
        localStorage.setItem('nashi_korni_state', JSON.stringify(state));
      } catch(e) {}
    }

    function loadAppState() {
      try {
        const raw = localStorage.getItem('nashi_korni_state');
        if (raw) {
          const saved = JSON.parse(raw);
          if (saved.selectedPersonId) state.selectedPersonId = saved.selectedPersonId;
          if (Array.isArray(saved.savedPersonIds)) state.savedPersonIds = saved.savedPersonIds;
        }
      } catch(e) {}
    }

    function initApp() {
      loadAppState();
      state.route = detectRouteFromURL();
      applyStateToUI();
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initApp);
    } else {
      initApp();
    }

    
    // =========================================================================
    // ИНТЕРАКТИВНАЯ ФОТОГАЛЕРЕЯ С ДВУХСТОРОННИМИ СНИМКАМИ (3D Flip & Lightbox)
    // =========================================================================
    

// PHOTOS loaded from app-data.js


    function filterGallery(cat, btnEl) {
      state.galleryFilter = cat || 'all';
      const tabs = document.querySelectorAll('[data-gal]');
      tabs.forEach(t => t.classList.remove('active'));
      if (btnEl) {
        btnEl.classList.add('active');
      } else {
        const match = document.querySelector(`[data-gal="${state.galleryFilter}"]`);
        if (match) match.classList.add('active');
      }
      renderGallery();
      persistAppState();
    }
      try { syncTreeCanvasInnerHTML(); } catch(e) {}

    
    function getAssetPath(path) {
      if (!path) return '';
      if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('//') || path.startsWith('data:')) return path;
      let clean = path.replace(/^\/+/, '').replace(/^\.\//, '');
      const pathname = window.location.pathname.toLowerCase();
      const isSubRoute = /\/(tree|gallery|maps|archive|book)(\/|$|\?|#)/i.test(pathname);
      if (isSubRoute) {
        return '../' + clean;
      }
      return clean;
    }

    
    function handleImgError(img) {
      if (!img) return;
      const currentSrc = img.getAttribute('src') || '';
      let attempted = parseInt(img.dataset.attemptedCount || '0', 10);
      
      if (attempted >= 50) {
        img.onerror = null;
        img.style.display = 'none';
        const box = img.parentElement;
        if (box && !box.querySelector('.photo-placeholder-frame')) {
          const code = img.getAttribute('alt') || 'Архивный снимок';
          box.insertAdjacentHTML('beforeend', `<div class="photo-placeholder-frame" style="padding:var(--space-md);text-align:center;color:var(--earth);font-family:var(--font-headline);font-size:0.88rem;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;width:100%;height:100%;background:linear-gradient(135deg, var(--paper) 0%, var(--paper-deep) 100%);border:1px dashed var(--earth);border-radius:4px;"><span style="font-size:1.6rem;line-height:1;">📷</span><strong style="color:var(--primary);">${code}</strong><span style="font-size:0.75rem;color:var(--muted);font-style:italic;">[Архивный снимок из альбома]</span></div>`);
        }
        return;
      }

      function listUnique(arr) {
        return arr.filter((item, index) => arr.indexOf(item) === index);
      }

      const m = currentSrc.match(/(?:photo_|ph_)?(\d+)(_front|_back)?\.(jpeg|jpg|png|webp|gif)/i);
      let numStr = m ? m[1] : '';
      let side = m ? (m[2] || '') : '';
      
      if (!numStr) {
        const digitsMatch = currentSrc.match(/(\d+)/);
        numStr = digitsMatch ? digitsMatch[1] : '';
      }
      
      if (numStr) {
        const num = parseInt(numStr, 10);
        const baseDir = getAssetPath('assets/photos/');
        const altDir = baseDir.startsWith('../') ? 'assets/photos/' : '../assets/photos/';
        const dirs = listUnique([baseDir, altDir, 'assets/photos/', '../assets/photos/']);
        
        const pads = listUnique([
          numStr,
          String(num).padStart(5, '0'),
          String(num).padStart(3, '0'),
          String(num).padStart(4, '0'),
          String(num)
        ]);
        const sides = listUnique(side ? [side, '', '_front'] : ['', '_front']);
        const exts = ['.jpeg', '.jpg', '.JPG', '.JPEG', '.png', '.PNG', '.webp'];
        
        const candidates = [];
        for (const d of dirs) {
          for (const p of pads) {
            for (const s of sides) {
              for (const e of exts) {
                candidates.push(`${d}photo_${p}${s}${e}`);
                candidates.push(`${d}PHOTO_${p}${s}${e}`);
              }
            }
          }
        }
        
        const tried = (img.dataset.tried || '').split('|');
        const nextSrc = candidates.find(v => v !== currentSrc && !tried.includes(v));
        if (nextSrc) {
          img.dataset.attemptedCount = String(attempted + 1);
          img.dataset.tried = (img.dataset.tried || '') + '|' + nextSrc;
          img.src = nextSrc;
          return;
        }
      }
      
      img.onerror = null;
      img.style.display = 'none';
      const box = img.parentElement;
      if (box && !box.querySelector('.photo-placeholder-frame')) {
        const code = img.getAttribute('alt') || 'Архивный снимок';
        box.insertAdjacentHTML('beforeend', `<div class="photo-placeholder-frame" style="padding:var(--space-md);text-align:center;color:var(--earth);font-family:var(--font-headline);font-size:0.88rem;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;width:100%;height:100%;background:linear-gradient(135deg, var(--paper) 0%, var(--paper-deep) 100%);border:1px dashed var(--earth);border-radius:4px;"><span style="font-size:1.6rem;line-height:1;">📷</span><strong style="color:var(--primary);">${code}</strong><span style="font-size:0.75rem;color:var(--muted);font-style:italic;">[Архивный снимок из альбома]</span></div>`);
      }
    }

    function renderGallery() {
      const grid = document.getElementById('photo-grid');
      if (!grid) return;

      const items = PHOTOS.filter(p => state.galleryFilter === 'all' || p.cat === state.galleryFilter);

      grid.innerHTML = items.map(p => {
        const srcFront = getAssetPath(p.imgFront);
        const badgeBack = p.hasBack ? `<span class="tag" style="background:var(--primary-container);color:var(--primary);border:1px solid var(--primary);font-size:0.75rem;">✍️ Есть надпись на обороте</span>` : '';
        
        const relLinks = (p.personIds || []).map(id => {
          const person = PERSONS.find(x => x.id === id);
          if (!person) return '';
          const nameClean = (person.name || '').trim();
          if (!nameClean || nameClean === '?' || nameClean.split(/\s+/).length < 2) return '';
          return `<button type="button" class="person-tag" onclick="event.stopPropagation();navigateTo(event, 'tree');selectPerson('${person.id}')">👤 ${nameClean}</button>`;
        }).filter(Boolean).join(' ');

        return `
          <article class="photo-card-3d" onclick="openLightbox('${p.id}')" style="background:var(--surface-container-low);border:1px solid var(--outline-variant);border-radius:var(--rounded);padding:var(--space-md);cursor:pointer;transition:transform 0.2s ease, box-shadow 0.2s ease;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--space-xs);gap:var(--space-xs);flex-wrap:wrap;">
              <span class="label-voice">${p.code} · ${p.year}</span>
              ${badgeBack}
            </div>
            
            <div class="photo-plate-box" style="position:relative;width:100%;height:220px;background:var(--surface-container);border:1px solid var(--outline);border-radius:4px;overflow:hidden;margin-bottom:var(--space-sm);display:flex;align-items:center;justify-content:center;">
              <img src="${srcFront}" alt="${p.title}" style="max-width:100%;max-height:100%;object-fit:contain;" onerror="handleImgError(this);">
            </div>

            <h3 style="font-family:var(--font-headline);font-size:1.15rem;margin-bottom:var(--space-xs);color:var(--primary);">${p.title}</h3>
            <p class="muted" style="font-size:0.875rem;margin-bottom:var(--space-xs);">${p.place}</p>
            <p style="font-size:0.9rem;line-height:1.4;margin-bottom:var(--space-sm);">${p.desc}</p>
            
            ${p.hasBack && p.transcript ? `<div class="doc-quote" style="font-size:0.825rem;padding:var(--space-xs) var(--space-sm);margin-bottom:var(--space-sm);font-style:italic;background:var(--surface-container);border-left:3px solid var(--primary);">${p.transcript}</div>` : ''}

            <div style="display:flex;gap:var(--space-xs);flex-wrap:wrap;align-items:center;margin-top:auto;">
              ${relLinks}
            </div>
          </article>
        `;
      }).join('');
    }

    function openLightbox(photoId) {
      const p = PHOTOS.find(x => x.id === photoId);
      if (!p) return;
      state.lightboxCurrentSide = 'front';
      const srcFront = getAssetPath(p.imgFront);

      const panel = document.getElementById('gallery-lightbox');
      const codeEl = document.getElementById('lb-code');
      const titleEl = document.getElementById('lb-title');
      const dateEl = document.getElementById('lb-date');
      const descEl = document.getElementById('lb-desc');
      const inscEl = document.getElementById('lb-inscription');
      const plateEl = document.getElementById('lb-plate');

      if (codeEl) codeEl.textContent = `${p.code} · ${p.year} · ${p.place}`;
      if (titleEl) titleEl.textContent = p.title;
      if (dateEl) dateEl.textContent = `Род: ${p.lineage} | Код в архиве: ${p.code}`;
      if (descEl) descEl.textContent = p.desc;

      if (inscEl) {
        if (p.hasBack && p.transcript) {
          inscEl.style.display = 'block';
          inscEl.innerHTML = `<strong>✍️ Рукописная надпись на обороте:</strong><br>${p.transcript}`;
        } else {
          inscEl.style.display = 'none';
        }
      }

      if (plateEl) {
        const backBtn = p.hasBack ? `<button type="button" class="btn btn-secondary" style="font-size:0.8rem;padding:4px 12px;margin-top:var(--space-xs);" onclick="toggleLightboxSide('${p.id}')">🔄 Перевернуть на оборот (<span id="lb-side-label">Лицевая сторона</span>)</button>` : '';
        plateEl.innerHTML = `
          <div style="display:flex;flex-direction:column;align-items:center;width:100%;">
            <img id="lb-main-img" src="${srcFront}" alt="${p.title}" style="max-width:100%;max-height:380px;object-fit:contain;border-radius:4px;border:1px solid var(--outline);cursor:zoom-in;" onclick="openFullscreenPhoto(this.src, '${p.title} (${p.code})')" onerror="handleImgError(this);">
            <div style="display:flex;gap:10px;align-items:center;margin-top:8px;">
              <button type="button" class="btn btn-secondary" style="font-size:0.8rem;padding:4px 12px;" onclick="openFullscreenPhoto(document.getElementById('lb-main-img').src, '${p.title} (${p.code})')">🔍 Открыть в полном размере</button>
              ${backBtn}
            </div>
          </div>
        `;
      }

      if (panel) {
        panel.style.display = 'block';
        panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    function toggleLightboxSide(photoId) {
      const p = PHOTOS.find(x => x.id === photoId);
      const imgEl = document.getElementById('lb-main-img');
      const sideLabel = document.getElementById('lb-side-label');
      if (!p || !imgEl) return;

      if (!state.lightboxCurrentSide) state.lightboxCurrentSide = 'front';

      if (state.lightboxCurrentSide === 'front') {
        state.lightboxCurrentSide = 'back';
        imgEl.src = getAssetPath(p.imgBack);
        if (sideLabel) sideLabel.textContent = 'Обратная сторона (рукопись)';
      } else {
        state.lightboxCurrentSide = 'front';
        imgEl.src = getAssetPath(p.imgFront);
        if (sideLabel) sideLabel.textContent = 'Лицевая сторона';
      }
    }

    function closeLightbox() {
      const panel = document.getElementById('gallery-lightbox');
      if (panel) panel.style.display = 'none';
    }


    /* MAPS LOGIC & DATA */
    

// MAP_PLACES loaded from app-data.js



    let leafletMapInstance = null;
    let leafletMarkersGroup = null;

    
    function filterMapPoints(cat, btn) {
      state.mapFilter = cat || 'all';
      if (btn) {
        const tabs = document.querySelectorAll('.pill-tabs [data-mapfilter]');
        tabs.forEach(t => t.classList.toggle('active', t === btn));
      }
      updateLeafletMarkers();
      renderMapCards();
    }

    function renderMapCards() {
      const grid = document.getElementById('map-cards-grid');
      if (!grid) return;

      const filtered = MAP_PLACES.filter(p => state.mapFilter === 'all' || p.cat === state.mapFilter);
      
      grid.innerHTML = filtered.map(p => {
        const relLinks = (p.personIds || []).map(id => {
          const person = PERSONS.find(x => x.id === id);
          if (!person) return '';
          return `<button type="button" class="person-tag" onclick="event.stopPropagation();navigateTo(event, 'tree');selectPerson('${person.id}')">👤 ${person.name}</button>`;
        }).filter(Boolean).join(' ');

        return `
          <article class="map-place-card" style="background:var(--surface-container-low);border:1px solid var(--outline-variant);border-radius:var(--rounded);padding:var(--space-md);display:flex;flex-direction:column;gap:var(--space-xs);">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:var(--space-xs);">
              <div>
                <span class="label-voice" style="font-size:0.75rem;color:var(--secondary);">${p.code}</span>
                <h3 style="font-family:var(--font-headline);font-size:1.15rem;color:var(--primary);margin:2px 0;">📍 ${p.title}</h3>
                <p class="muted" style="font-size:0.85rem;margin:0;">${p.region}</p>
              </div>
              <button type="button" class="btn btn-subtle" onclick="zoomToPlace('${p.id}')" style="font-size:0.8rem;padding:4px 10px;white-space:nowrap;">🎯 На карте</button>
            </div>
            <p style="font-size:0.9rem;line-height:1.4;margin:var(--space-xs) 0;">${p.desc}</p>
            <div style="margin-top:auto;display:flex;gap:4px;flex-wrap:wrap;align-items:center;">
              ${relLinks}
            </div>
          </article>
        `;
      }).join('');
    }


    function initLeafletMap() {
      const mapEl = document.getElementById('map-leaflet');
      const fallbackEl = document.getElementById('map-fallback');
      if (!mapEl) return;

      if (typeof L === 'undefined') {
        if (fallbackEl) fallbackEl.style.display = 'flex';
        setTimeout(initLeafletMap, 600);
        return;
      }

      if (fallbackEl) fallbackEl.style.display = 'none';

      if (!leafletMapInstance) {
        try {
          leafletMapInstance = L.map('map-leaflet', {
            center: [53.2, 49.5],
            zoom: 6,
            scrollWheelZoom: false
          });

          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 18,
            attribution: '&copy; OpenStreetMap'
          }).addTo(leafletMapInstance);

          leafletMarkersGroup = L.layerGroup().addTo(leafletMapInstance);
        } catch(e) {
          console.warn('Leaflet init error:', e);
        }
      }

      updateLeafletMarkers();

      setTimeout(() => {
        if (leafletMapInstance) {
          leafletMapInstance.invalidateSize();
        }
      }, 200);
    }

    
    function updateLeafletMarkers() {
      if (!leafletMapInstance || !leafletMarkersGroup || typeof L === 'undefined') return;

      leafletMarkersGroup.clearLayers();
      const filterVal = state.mapFilter || 'all';
      const filtered = MAP_PLACES.filter(p => {
        if (filterVal === 'all') return true;
        if (filterVal === p.cat) return true;
        if (p.lineages && p.lineages.includes(filterVal)) return true;
        return false;
      });

      filtered.forEach(p => {
        const lineageStr = (p.lineages || []).join(' · ');
        const badgeHtml = '<div class="map-pointer-badge" onclick="zoomToPlace('' + p.id + '')"><span class="pointer-pin">📍</span><div class="pointer-info"><span class="pointer-title">' + p.title + '</span><span class="pointer-lineages">' + lineageStr + '</span></div></div>';
        
        const customIcon = L.divIcon({
          html: badgeHtml,
          className: 'custom-map-pointer-wrapper',
          iconSize: [180, 48],
          iconAnchor: [90, 24]
        });

        const marker = L.marker([p.lat, p.lng], { icon: customIcon }).addTo(leafletMarkersGroup);
        const popupContent = '<div style="font-family:sans-serif;max-width:260px;padding:6px;"><strong style="font-size:1.05rem;color:#6b1d2f;display:block;margin-bottom:4px;">📍 ' + p.title + '</strong><div style="font-size:0.82rem;color:#6b5a43;margin-bottom:6px;font-weight:700;">Роды: ' + lineageStr + '</div><div style="font-size:0.8rem;color:#666;margin-bottom:6px;">' + p.region + '</div><p style="font-size:0.85rem;line-height:1.35;margin-bottom:10px;">' + p.desc + '</p><button type="button" onclick="navigateTo(event, 'tree')" style="background:#6b1d2f;color:#fff;border:none;padding:6px 12px;border-radius:4px;cursor:pointer;font-size:0.8rem;font-weight:600;">🌳 Перейти к родам в Древе</button></div>';
        marker.bindPopup(popupContent);
      });

      if (filtered.length > 0 && leafletMapInstance) {
        try {
          const group = new L.featureGroup(leafletMarkersGroup.getLayers());
          if (group.getLayers().length > 0) {
            leafletMapInstance.fitBounds(group.getBounds().pad(0.25));
          }
        } catch(e) {}
      }
    }
    

    function zoomToPlace(placeId) {
      const p = MAP_PLACES.find(x => x.id === placeId);
      if (!p) return;

      const mapBox = document.getElementById('family-map-box');
      if (mapBox) mapBox.scrollIntoView({ behavior: 'smooth', block: 'center' });

      if (leafletMapInstance && typeof L !== 'undefined') {
        leafletMapInstance.setView([p.lat, p.lng], 10, { animate: true });
        if (leafletMarkersGroup) {
          leafletMarkersGroup.eachLayer(layer => {
            const latLng = layer.getLatLng();
            if (Math.abs(latLng.lat - p.lat) < 0.001 && Math.abs(latLng.lng - p.lng) < 0.001) {
              layer.openPopup();
            }
          });
        }
      }
    }


    function openFullscreenPhoto(src, caption) {
      const modal = document.getElementById('photo-fullscreen-modal');
      const img = document.getElementById('fs-main-img');
      const cap = document.getElementById('fs-caption');
      const dlBtn = document.getElementById('fs-download-btn');
      if (!modal || !img) return;
      img.src = src;
      if (cap) cap.textContent = caption || '';
      if (dlBtn) dlBtn.href = src;
      modal.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    }

    function closeFullscreenPhoto(e) {
      if (e) e.stopPropagation();
      const modal = document.getElementById('photo-fullscreen-modal');
      if (modal) modal.style.display = 'none';
      document.body.style.overflow = '';
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeFullscreenPhoto();
    });



function applyStateToUI() {
      applyRouteView();
      const selPerson = PERSONS.find(p => p.id === state.selectedPersonId) || PERSONS[0];
      if (selPerson) {
        renderDynamicTree(selPerson);
        renderDossier(selPerson);
      }
      filterPersons();
      renderSavedList();
      if (typeof filterGallery === 'function') filterGallery(state.galleryFilter);
      if (typeof switchBookTab === 'function') switchBookTab(state.bookTab);
    }

  