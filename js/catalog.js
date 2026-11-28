/**
 * ===================================================================
 * ШІ-МАЙСТЕРНЯ (AI WORKSHOP) — КАТАЛОГ, ФІЛЬТРАЦІЯ ТА ПОШУК
 * ===================================================================
 * Забезпечує комбіновану фільтрацію в реальному часі за 4 параметрами:
 * 1. Завдання
 * 2. Бюджет (повзунок $/міс + швидкі пресети)
 * 3. Наявність безкоштовного тарифу
 * 4. Тип результату (мульти-чіпси з динамічними лічильниками)
 * + живий пошук, сортування, перемикання Grid/List, синхронізація URL.
 */

window.AIWorkshopCatalog = (function() {
  const { RESULT_TYPES, TASKS, FREE_TIER_TYPES, escapeHtml, sanitizeUrl } = window.AIWorkshopData;

  function getAllServices() {
    return window.AIWorkshopData.getAllAvailableServices();
  }

  const filterState = {
    selectedResultTypes: new Set(),
    selectedTask: 'all',
    maxBudget: 100,
    freeTierType: 'all',
    searchQuery: '',
    sortBy: 'popularity'
  };

  let containerEl = null;
  let countEl = null;
  let activeChipsEl = null;
  let budgetSliderEl = null;
  let budgetValueEl = null;
  let searchInputEl = null;
  let sortSelectEl = null;
  let taskSelectEl = null;
  let currentViewMode = 'grid';

  function init() {
    containerEl = document.getElementById('catalog-cards-container');
    countEl = document.getElementById('catalog-results-count');
    activeChipsEl = document.getElementById('active-filters-chips');
    budgetSliderEl = document.getElementById('budget-slider');
    budgetValueEl = document.getElementById('budget-value-display');
    searchInputEl = document.getElementById('catalog-search-input');
    sortSelectEl = document.getElementById('catalog-sort-select');
    taskSelectEl = document.getElementById('task-filter-select');

    parseUrlParameters();
    syncControlsWithState();
    setupEventListeners();
    setupViewToggle();
    renderResultTypePills();
    render();
  }

  function syncControlsWithState() {
    if (taskSelectEl) {
      taskSelectEl.value = filterState.selectedTask;
    }
    if (budgetSliderEl) {
      budgetSliderEl.value = filterState.maxBudget;
    }
    if (budgetValueEl) {
      budgetValueEl.textContent = filterState.maxBudget >= 100 ? 'Будь-який ($100+)' : `до $${filterState.maxBudget} / міс`;
    }
    if (searchInputEl && filterState.searchQuery) {
      searchInputEl.value = filterState.searchQuery;
    }
    const matchingRadio = document.querySelector(`input[name="freeTierFilter"][value="${filterState.freeTierType}"]`);
    if (matchingRadio) {
      matchingRadio.checked = true;
    }
  }

  function parseUrlParameters() {
    try {
      const params = new URLSearchParams(window.location.search);
      const typeParam = params.get('type') || params.get('resultType');
      const rawTaskParam = params.get('task');
      const taskAliases = { study: 'learning', writing: 'copywriting', code: 'programming' };
      const taskParam = rawTaskParam ? (taskAliases[rawTaskParam] || rawTaskParam) : null;
      const budgetParam = params.get('budget');
      const freeTierParam = params.get('freeTier');
      const searchParam = params.get('search');

      if (typeParam && RESULT_TYPES[typeParam]) {
        filterState.selectedResultTypes.clear();
        filterState.selectedResultTypes.add(typeParam);
      }

      if (taskParam && TASKS[taskParam]) {
        filterState.selectedTask = taskParam;
      }

      if (budgetParam === 'free') {
        filterState.maxBudget = 0;
        filterState.freeTierType = 'freemium';
      } else if (budgetParam !== null && budgetParam !== '') {
        const parsedBudget = Number(budgetParam);
        if (Number.isFinite(parsedBudget)) {
          filterState.maxBudget = Math.max(0, Math.min(100, Math.round(parsedBudget)));
        }
      }

      if (freeTierParam && FREE_TIER_TYPES[freeTierParam]) {
        filterState.freeTierType = freeTierParam;
      }

      if (searchParam) {
        filterState.searchQuery = searchParam.trim().toLowerCase();
      }
    } catch (e) {
      console.warn('Не вдалося розібрати URL параметри:', e);
    }
  }

  function setupViewToggle() {
    const gridBtn = document.getElementById('view-mode-grid');
    const listBtn = document.getElementById('view-mode-list');

    if (gridBtn && listBtn) {
      gridBtn.addEventListener('click', () => {
        currentViewMode = 'grid';
        gridBtn.classList.add('bg-indigo-600', 'text-white');
        gridBtn.classList.remove('text-slate-700', 'dark:text-slate-300');
        gridBtn.setAttribute('aria-pressed', 'true');
        listBtn.classList.remove('bg-indigo-600', 'text-white');
        listBtn.classList.add('text-slate-700', 'dark:text-slate-300');
        listBtn.setAttribute('aria-pressed', 'false');
        render();
      });

      listBtn.addEventListener('click', () => {
        currentViewMode = 'list';
        listBtn.classList.add('bg-indigo-600', 'text-white');
        listBtn.classList.remove('text-slate-700', 'dark:text-slate-300');
        listBtn.setAttribute('aria-pressed', 'true');
        gridBtn.classList.remove('bg-indigo-600', 'text-white');
        gridBtn.classList.add('text-slate-700', 'dark:text-slate-300');
        gridBtn.setAttribute('aria-pressed', 'false');
        render();
      });
    }
  }

  function setupEventListeners() {
    if (searchInputEl) {
      searchInputEl.addEventListener('input', (e) => {
        filterState.searchQuery = e.target.value.trim().toLowerCase();
        render();
      });
    }

    if (sortSelectEl) {
      sortSelectEl.addEventListener('change', (e) => {
        filterState.sortBy = e.target.value;
        render();
      });
    }

    if (taskSelectEl) {
      taskSelectEl.addEventListener('change', (e) => {
        filterState.selectedTask = e.target.value;
        if (window.AIWorkshopAnalytics) window.AIWorkshopAnalytics.trackEvent('filter_change', { filter: 'task' });
        render();
      });
    }

    if (budgetSliderEl) {
      budgetSliderEl.addEventListener('input', (e) => {
        const val = Math.max(0, Math.min(100, parseInt(e.target.value, 10) || 0));
        filterState.maxBudget = val;
        if (budgetValueEl) {
          budgetValueEl.textContent = val >= 100 ? 'Будь-який ($100+)' : `до $${val} / міс`;
        }
        render();
      });
    }

    document.querySelectorAll('input[name="freeTierFilter"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        filterState.freeTierType = e.target.value;
        render();
      });
    });

    document.querySelectorAll('[data-budget-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const preset = btn.getAttribute('data-budget-preset');
        if (preset === '0') setBudget(0);
        else if (preset === '20') setBudget(20);
        else if (preset === '50') setBudget(50);
        else if (preset === 'all') setBudget(100);
      });
    });

    const resetBtn = document.getElementById('reset-filters-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', resetFilters);
    }
  }

  function setBudget(val) {
    const safeVal = Math.max(0, Math.min(100, Number(val) || 0));
    filterState.maxBudget = safeVal;
    if (budgetSliderEl) budgetSliderEl.value = safeVal;
    if (budgetValueEl) {
      budgetValueEl.textContent = safeVal >= 100 ? 'Будь-який ($100+)' : `до $${safeVal} / міс`;
    }
    render();
  }

  function renderResultTypePills() {
    const pillsContainer = document.getElementById('result-type-pills-container');
    if (!pillsContainer) return;

    const allServices = getAllServices();

    let html = `
      <button type="button" data-result-all class="result-pill min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 ${filterState.selectedResultTypes.size === 0 ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400'}">
        <span>Усі типи</span>
        <span class="px-1.5 py-0.5 rounded-full text-[11px] font-bold ${filterState.selectedResultTypes.size === 0 ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200'}">${allServices.length}</span>
      </button>
    `;

    Object.values(RESULT_TYPES).forEach(typeDef => {
      const isSelected = filterState.selectedResultTypes.has(typeDef.id);
      const count = allServices.filter(s => Array.isArray(s.resultTypes) && s.resultTypes.includes(typeDef.id)).length;

      html += `
        <button type="button" data-result-type="${escapeHtml(typeDef.id)}" aria-pressed="${isSelected ? 'true' : 'false'}" class="result-pill min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 ${isSelected ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400'}">
          <i data-lucide="${escapeHtml(typeDef.icon)}" class="w-3.5 h-3.5"></i>
          <span>${escapeHtml(typeDef.label)}</span>
          <span class="px-1.5 py-0.5 rounded-full text-[11px] font-bold ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200'}">${count}</span>
        </button>
      `;
    });

    pillsContainer.innerHTML = html;

    pillsContainer.querySelectorAll('[data-result-all]').forEach(btn => {
      btn.addEventListener('click', () => {
        filterState.selectedResultTypes.clear();
        renderResultTypePills();
        render();
      });
    });

    pillsContainer.querySelectorAll('[data-result-type]').forEach(btn => {
      btn.addEventListener('click', () => {
        const typeId = btn.getAttribute('data-result-type');
        if (filterState.selectedResultTypes.has(typeId)) {
          filterState.selectedResultTypes.delete(typeId);
        } else {
          filterState.selectedResultTypes.add(typeId);
        }
        renderResultTypePills();
        render();
      });
    });

    if (window.lucide) window.lucide.createIcons({ nodes: [pillsContainer] });
  }

  function getFilteredServices() {
    const all = getAllServices();

    return all.filter(service => {
      if (filterState.selectedResultTypes.size > 0) {
        const hasMatchingType = (service.resultTypes || []).some(t => filterState.selectedResultTypes.has(t));
        if (!hasMatchingType) return false;
      }

      if (filterState.selectedTask !== 'all') {
        if (!(service.tasks || []).includes(filterState.selectedTask)) return false;
      }

      if (filterState.maxBudget < 100) {
        if (Number(service.monthlyPrice) > filterState.maxBudget) return false;
      }

      if (filterState.freeTierType === 'free') {
        if (service.freeTierType !== 'free') return false;
      } else if (filterState.freeTierType === 'freemium') {
        if (!service.hasFreeTier) return false;
      } else if (filterState.freeTierType === 'paid') {
        if (service.hasFreeTier) return false;
      }

      if (filterState.searchQuery) {
        const q = filterState.searchQuery;
        const matchesName = (service.name || '').toLowerCase().includes(q);
        const matchesTagline = (service.tagline || '').toLowerCase().includes(q);
        const matchesDesc = (service.description || '').toLowerCase().includes(q);
        const matchesPros = (service.pros || []).some(p => p.toLowerCase().includes(q));
        if (!matchesName && !matchesTagline && !matchesDesc && !matchesPros) return false;
      }

      return true;
    });
  }

  function sortServices(services) {
    const sorted = [...services];
    switch (filterState.sortBy) {
      case 'rating':
        return sorted.sort((a, b) => b.rating - a.rating || b.popularity - a.popularity);
      case 'price-asc':
        return sorted.sort((a, b) => a.monthlyPrice - b.monthlyPrice || b.rating - a.rating);
      case 'price-desc':
        return sorted.sort((a, b) => b.monthlyPrice - a.monthlyPrice || b.rating - a.rating);
      case 'name':
        return sorted.sort((a, b) => a.name.localeCompare(b.name, 'uk'));
      case 'popularity':
      default:
        return sorted.sort((a, b) => b.popularity - a.popularity || b.rating - a.rating);
    }
  }

  function renderActiveChips() {
    if (!activeChipsEl) return;

    const chips = [];

    if (filterState.selectedResultTypes.size > 0) {
      filterState.selectedResultTypes.forEach(rt => {
        const def = RESULT_TYPES[rt];
        chips.push({
          label: `Тип: ${def ? def.label : rt}`,
          remove: () => {
            filterState.selectedResultTypes.delete(rt);
            renderResultTypePills();
            render();
          }
        });
      });
    }

    if (filterState.selectedTask !== 'all') {
      const taskDef = TASKS[filterState.selectedTask];
      chips.push({
        label: `Завдання: ${taskDef ? taskDef.label : filterState.selectedTask}`,
        remove: () => {
          filterState.selectedTask = 'all';
          if (taskSelectEl) taskSelectEl.value = 'all';
          render();
        }
      });
    }

    if (filterState.maxBudget < 100) {
      chips.push({
        label: `Бюджет: до $${filterState.maxBudget}/міс`,
        remove: () => setBudget(100)
      });
    }

    if (filterState.freeTierType !== 'all') {
      const freeTierDef = FREE_TIER_TYPES[filterState.freeTierType];
      chips.push({
        label: `Тариф: ${freeTierDef ? freeTierDef.label : filterState.freeTierType}`,
        remove: () => {
          filterState.freeTierType = 'all';
          const radioAll = document.querySelector('input[name="freeTierFilter"][value="all"]');
          if (radioAll) radioAll.checked = true;
          render();
        }
      });
    }

    if (filterState.searchQuery) {
      chips.push({
        label: `Пошук: "${filterState.searchQuery}"`,
        remove: () => {
          filterState.searchQuery = '';
          if (searchInputEl) searchInputEl.value = '';
          render();
        }
      });
    }

    if (chips.length === 0) {
      activeChipsEl.innerHTML = '';
      activeChipsEl.classList.add('hidden');
      return;
    }

    activeChipsEl.classList.remove('hidden');
    activeChipsEl.innerHTML = `
      <div class="flex items-center gap-2 flex-wrap text-xs">
        <span class="text-slate-600 dark:text-slate-400 font-medium">Активні фільтри:</span>
        ${chips.map((chip, idx) => `
          <button type="button" data-chip-idx="${idx}" class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-200 rounded-lg hover:bg-rose-50 hover:text-rose-700 transition group border border-indigo-200 dark:border-indigo-900/60">
            <span>${escapeHtml(chip.label)}</span>
            <i data-lucide="x" class="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-300 group-hover:text-rose-600"></i>
          </button>
        `).join('')}
        <button type="button" id="clear-all-chips" class="text-xs text-rose-600 dark:text-rose-400 hover:text-rose-800 underline font-semibold ml-2 py-1">Скинути всі</button>
      </div>
    `;

    chips.forEach((chip, idx) => {
      const btn = activeChipsEl.querySelector(`[data-chip-idx="${idx}"]`);
      if (btn) btn.addEventListener('click', chip.remove);
    });

    const clearAllBtn = activeChipsEl.querySelector('#clear-all-chips');
    if (clearAllBtn) clearAllBtn.addEventListener('click', resetFilters);

    if (window.lucide) window.lucide.createIcons({ nodes: [activeChipsEl] });
  }

  function resetFilters() {
    filterState.selectedResultTypes.clear();
    filterState.selectedTask = 'all';
    filterState.maxBudget = 100;
    filterState.freeTierType = 'all';
    filterState.searchQuery = '';
    filterState.sortBy = 'popularity';

    if (taskSelectEl) taskSelectEl.value = 'all';
    if (budgetSliderEl) budgetSliderEl.value = 100;
    if (budgetValueEl) budgetValueEl.textContent = 'Будь-який ($100+)';
    if (searchInputEl) searchInputEl.value = '';
    if (sortSelectEl) sortSelectEl.value = 'popularity';

    const radioAll = document.querySelector('input[name="freeTierFilter"][value="all"]');
    if (radioAll) radioAll.checked = true;

    renderResultTypePills();
    render();
  }

  function applyWizardFilters(params) {
    if (params.resultType) {
      filterState.selectedResultTypes.clear();
      filterState.selectedResultTypes.add(params.resultType);
    }
    if (params.task) {
      filterState.selectedTask = params.task;
      if (taskSelectEl) taskSelectEl.value = params.task;
    }
    if (typeof params.maxBudget === 'number') {
      setBudget(params.maxBudget);
    }
    if (params.freeTierType) {
      filterState.freeTierType = params.freeTierType;
      const radio = document.querySelector(`input[name="freeTierFilter"][value="${params.freeTierType}"]`);
      if (radio) radio.checked = true;
    }

    renderResultTypePills();
    render();

    const catalogSection = document.getElementById('catalog');
    if (catalogSection) {
      catalogSection.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function render() {
    if (!containerEl) return;

    const filtered = getFilteredServices();
    const sorted = sortServices(filtered);

    if (countEl) {
      countEl.textContent = sorted.length;
    }

    renderActiveChips();

    if (sorted.length === 0) {
      containerEl.innerHTML = `
        <div class="col-span-full py-16 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
          <div class="w-20 h-20 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <i data-lucide="search-x" class="w-10 h-10"></i>
          </div>
          <h3 class="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">За вашим запитом нічого не знайдено</h3>
          <p class="text-slate-600 dark:text-slate-400 text-sm max-w-md mx-auto mb-6">
            Спробуйте пом'якшити критерії: збільшити максимальний бюджет, увімкнути інші типи результатів або очистити пошуковий рядок.
          </p>
          <button type="button" onclick="AIWorkshopCatalog.resetFilters()" class="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition shadow-lg hover:shadow-indigo-500/25">
            Скинути всі фільтри
          </button>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons({ nodes: [containerEl] });
      return;
    }

    if (currentViewMode === 'list') {
      containerEl.className = 'flex flex-col space-y-4';
    } else {
      containerEl.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6';
    }

    const favorites = window.AIWorkshopFavorites.getFavorites();
    const compareList = window.AIWorkshopFavorites.getCompareList();

    let html = '';
    sorted.forEach(service => {
      const isFav = favorites.includes(service.id);
      const isComp = compareList.includes(service.id);

      const safeId = escapeHtml(service.id);
      const safeName = escapeHtml(service.name);
      const safeTagline = escapeHtml(service.tagline);
      const safeDesc = escapeHtml(service.description);
      const safePriceLabel = escapeHtml(service.priceLabel);
      const safeFreeTierDetails = escapeHtml(service.freeTierDetails);
      const safeUrl = sanitizeUrl(service.url);

      if (currentViewMode === 'list') {
        html += `
          <article class="clay-card rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition relative overflow-hidden group">
            <div class="flex items-start gap-4 flex-grow min-w-0">
              ${window.AIWorkshopData.renderServiceBadge(service, 'w-12 h-12 rounded-2xl')}
              <div class="space-y-1 min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <h3 class="font-bold text-slate-900 dark:text-white text-base group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                    ${safeName}
                  </h3>
                  <span class="text-xs font-bold text-amber-700 dark:text-amber-400">★ ${escapeHtml(service.rating)}</span>
                  <span class="text-xs text-slate-500 dark:text-slate-400" aria-hidden="true">•</span>
                  <span class="text-xs font-bold ${service.monthlyPrice === 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-300'}">
                    ${safePriceLabel}
                  </span>
                </div>
                <p class="text-xs text-slate-600 dark:text-slate-300 line-clamp-1">${safeDesc}</p>
                <div class="flex flex-wrap gap-1.5 pt-1">
                  ${(service.resultTypes || []).map(rt => {
                    const def = RESULT_TYPES[rt];
                    return `<span class="px-2 py-0.5 rounded text-[11px] font-semibold badge-${escapeHtml(rt)}">${escapeHtml(def ? def.label : rt)}</span>`;
                  }).join('')}
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800">
              <button type="button" data-compare-id="${safeId}" onclick="AIWorkshopFavorites.toggleCompare('${safeId}')" class="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition ${isComp ? 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50' : 'text-slate-500 dark:text-slate-400'}" title="Порівняти" aria-label="Порівняти">
                <i data-lucide="scale" class="w-4 h-4"></i>
              </button>
              <button type="button" data-fav-id="${safeId}" onclick="AIWorkshopFavorites.toggleFavorite('${safeId}')" class="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition ${isFav ? 'text-rose-600 bg-rose-50 dark:bg-rose-950/50' : 'text-slate-500 dark:text-slate-400'}" title="В обране" aria-label="В обране">
                <i data-lucide="heart" class="w-4 h-4 ${isFav ? 'fill-rose-500' : ''}"></i>
              </button>
              <button type="button" onclick="AIWorkshopModal.open('${safeId}')" class="px-4 py-2.5 min-h-[44px] bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl transition flex items-center gap-1.5 shadow-sm">
                <span>Деталі</span>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </article>
        `;
      } else {
        html += `
          <article class="clay-card rounded-2xl p-5 flex flex-col justify-between transition relative overflow-hidden group">
            <div>
              <div class="flex items-start justify-between gap-3 mb-3">
                <div class="flex items-center gap-3 min-w-0">
                  ${window.AIWorkshopData.renderServiceBadge(service, 'w-11 h-11 rounded-2xl')}
                  <div class="min-w-0">
                    <h3 class="font-bold text-slate-900 dark:text-white text-base group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition leading-snug">
                      ${safeName}
                    </h3>
                    <div class="flex items-center gap-2 mt-0.5 flex-wrap">
                      <span class="inline-flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-400">
                        ★ ${escapeHtml(service.rating)}
                      </span>
                      <span class="text-xs text-slate-500 dark:text-slate-400" aria-hidden="true">•</span>
                      <span class="text-xs font-semibold ${service.monthlyPrice === 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-300'}">
                        ${safePriceLabel}
                      </span>
                    </div>
                  </div>
                </div>

                <div class="flex items-center gap-1.5 shrink-0">
                  <button type="button" data-compare-id="${safeId}" onclick="AIWorkshopFavorites.toggleCompare('${safeId}')" class="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-800 transition ${isComp ? 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50' : 'text-slate-500 dark:text-slate-400'}" title="${isComp ? 'Видалити з порівняння' : 'Додати до порівняння'}" aria-label="Порівняти">
                    <i data-lucide="scale" class="w-4 h-4"></i>
                  </button>
                  <button type="button" data-fav-id="${safeId}" onclick="AIWorkshopFavorites.toggleFavorite('${safeId}')" class="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-800 transition ${isFav ? 'text-rose-600 bg-rose-50 dark:bg-rose-950/50' : 'text-slate-500 dark:text-slate-400'}" title="${isFav ? 'Видалити з обраного' : 'Додати в обране'}" aria-label="В обране">
                    <i data-lucide="heart" class="w-4 h-4 ${isFav ? 'fill-rose-500' : ''}"></i>
                  </button>
                </div>
              </div>

              <p class="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2 italic line-clamp-1">
                "${safeTagline}"
              </p>
              <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4 line-clamp-2">
                ${safeDesc}
              </p>

              <div class="flex flex-wrap gap-1.5 mb-3">
                ${(service.resultTypes || []).map(rt => {
                  const def = RESULT_TYPES[rt];
                  return `<span class="px-2 py-0.5 rounded-md text-[11px] font-semibold badge-${escapeHtml(rt)}">${escapeHtml(def ? def.label : rt)}</span>`;
                }).join('')}
              </div>

              <div class="text-[11px] py-1.5 px-2.5 rounded-lg mb-4 flex items-center gap-1.5 ${service.hasFreeTier ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}">
                <i data-lucide="${service.hasFreeTier ? 'gift' : 'lock'}" class="w-3.5 h-3.5 shrink-0"></i>
                <span class="truncate">${service.hasFreeTier ? safeFreeTierDetails : 'Тільки платна підписка'}</span>
              </div>
            </div>

            <div class="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 mt-2">
              <button type="button" onclick="AIWorkshopModal.open('${safeId}')" class="px-3.5 py-2 min-h-[40px] bg-slate-100 hover:bg-indigo-600 hover:text-white dark:bg-slate-800 dark:hover:bg-indigo-600 text-slate-800 dark:text-slate-200 font-semibold text-xs rounded-xl transition flex items-center gap-1.5">
                <span>Детальніше</span>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </button>

              <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition" title="Офіційний сайт ${safeName}" aria-label="Офіційний сайт ${safeName}">
                <i data-lucide="external-link" class="w-4 h-4"></i>
              </a>
            </div>
          </article>
        `;
      }
    });

    containerEl.innerHTML = html;
    if (window.lucide) window.lucide.createIcons({ nodes: [containerEl] });
    window.AIWorkshopFavorites.updateCounters();
  }

  return {
    init,
    render,
    resetFilters,
    setBudget,
    applyWizardFilters,
    getAllServices,
    renderResultTypePills
  };
})();
