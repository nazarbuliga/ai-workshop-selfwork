/**
 * ===================================================================
 * ШІ-МАЙСТЕРНЯ (AI WORKSHOP) — КАТАЛОГ, ФІЛЬТРАЦІЯ ТА ПОШУК
 * ===================================================================
 * Забезпечує миттєву комбіновану фільтрацію за 4 параметрами:
 * 1. Завдання
 * 2. Бюджет (повзунок $/міс + категорії)
 * 3. Наявність безкоштовного тарифу
 * 4. Тип результату (мульти-чіпси з лічильниками)
 * + живий пошук, сортування, активні бейджі фільтрів та скидання.
 */

window.AIWorkshopCatalog = (function() {
  const { INITIAL_AI_SERVICES, STORAGE_KEYS, RESULT_TYPES, TASKS } = window.AIWorkshopData;

  // Отримання користувацьких сервісів із localStorage
  function getCustomServices() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.customServices);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Помилка завантаження custom services:', e);
      return [];
    }
  }

  // Об'єднаний повний список сервісів
  function getAllServices() {
    return [...getCustomServices(), ...INITIAL_AI_SERVICES];
  }

  // Стан фільтрів
  const filterState = {
    selectedResultTypes: new Set(), // порожній Set = усі типи
    selectedTask: 'all',
    maxBudget: 100, // 100 означає $100+ (будь-який бюджет)
    freeTierType: 'all',
    searchQuery: '',
    sortBy: 'popularity' // popularity | rating | price-asc | price-desc | name
  };

  // DOM-елементи
  let containerEl = null;
  let countEl = null;
  let activeChipsEl = null;
  let budgetSliderEl = null;
  let budgetValueEl = null;
  let searchInputEl = null;
  let sortSelectEl = null;
  let taskSelectEl = null;
  let freeTierRadios = [];

  // Ініціалізація каталогу
  function init() {
    containerEl = document.getElementById('catalog-cards-container');
    countEl = document.getElementById('catalog-results-count');
    activeChipsEl = document.getElementById('active-filters-chips');
    budgetSliderEl = document.getElementById('budget-slider');
    budgetValueEl = document.getElementById('budget-value-display');
    searchInputEl = document.getElementById('catalog-search-input');
    sortSelectEl = document.getElementById('catalog-sort-select');
    taskSelectEl = document.getElementById('task-filter-select');

    // Перевірка URL параметрів для прямого переходу з інших сторінок
    parseUrlParameters();

    setupEventListeners();
    setupViewToggle();
    renderResultTypePills();
    render();
  }

  // Обробка параметрів із URL (наприклад: catalog.html?type=video&budget=free)
  function parseUrlParameters() {
    try {
      const params = new URLSearchParams(window.location.search);
      const typeParam = params.get('type');
      const taskParam = params.get('task');
      const budgetParam = params.get('budget');
      const searchParam = params.get('search');

      if (typeParam && RESULT_TYPES[typeParam]) {
        filterState.selectedResultTypes.clear();
        filterState.selectedResultTypes.add(typeParam);
      }

      if (taskParam && TASKS[taskParam]) {
        filterState.selectedTask = taskParam;
        if (taskSelectEl) taskSelectEl.value = taskParam;
      }

      if (budgetParam === 'free') {
        filterState.maxBudget = 0;
        filterState.freeTierType = 'freemium';
        if (budgetSliderEl) budgetSliderEl.value = 0;
      } else if (budgetParam && !isNaN(budgetParam)) {
        filterState.maxBudget = parseInt(budgetParam, 10);
        if (budgetSliderEl) budgetSliderEl.value = filterState.maxBudget;
      }

      if (searchParam) {
        filterState.searchQuery = searchParam.trim().toLowerCase();
        if (searchInputEl) searchInputEl.value = searchParam;
      }
    } catch (e) {
      console.warn('Не вдалося розібрати URL параметри:', e);
    }
  }

  // Перемикач видових режимів (Сітка / Список)
  let currentViewMode = 'grid'; // 'grid' | 'list'

  function setupViewToggle() {
    const gridBtn = document.getElementById('view-mode-grid');
    const listBtn = document.getElementById('view-mode-list');

    if (gridBtn && listBtn) {
      gridBtn.addEventListener('click', () => {
        currentViewMode = 'grid';
        gridBtn.classList.add('bg-indigo-600', 'text-white');
        gridBtn.classList.remove('bg-slate-100', 'text-slate-600', 'dark:bg-slate-800');
        listBtn.classList.remove('bg-indigo-600', 'text-white');
        listBtn.classList.add('bg-slate-100', 'text-slate-600', 'dark:bg-slate-800');
        render();
      });

      listBtn.addEventListener('click', () => {
        currentViewMode = 'list';
        listBtn.classList.add('bg-indigo-600', 'text-white');
        listBtn.classList.remove('bg-slate-100', 'text-slate-600', 'dark:bg-slate-800');
        gridBtn.classList.remove('bg-indigo-600', 'text-white');
        gridBtn.classList.add('bg-slate-100', 'text-slate-600', 'dark:bg-slate-800');
        render();
      });
    }
  }

  // Налаштування слухачів подій
  function setupEventListeners() {
    // Живий пошук
    if (searchInputEl) {
      searchInputEl.addEventListener('input', (e) => {
        filterState.searchQuery = e.target.value.trim().toLowerCase();
        render();
      });
    }

    // Сортування
    if (sortSelectEl) {
      sortSelectEl.addEventListener('change', (e) => {
        filterState.sortBy = e.target.value;
        render();
      });
    }

    // Вибір завдання
    if (taskSelectEl) {
      taskSelectEl.addEventListener('change', (e) => {
        filterState.selectedTask = e.target.value;
        render();
      });
    }

    // Повзунок бюджету
    if (budgetSliderEl) {
      budgetSliderEl.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        filterState.maxBudget = val;
        if (budgetValueEl) {
          budgetValueEl.textContent = val >= 100 ? 'Будь-який ($100+)' : `до $${val} / міс`;
        }
        render();
      });
    }

    // Радіокнопки безкоштовного тарифу
    document.querySelectorAll('input[name="freeTierFilter"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        filterState.freeTierType = e.target.value;
        render();
      });
    });

    // Швидкі кнопки бюджету
    document.querySelectorAll('[data-budget-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const preset = btn.getAttribute('data-budget-preset');
        if (preset === '0') {
          setBudget(0);
        } else if (preset === '20') {
          setBudget(20);
        } else if (preset === '50') {
          setBudget(50);
        } else if (preset === 'all') {
          setBudget(100);
        }
      });
    });

    // Кнопка скидання фільтрів
    const resetBtn = document.getElementById('reset-filters-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', resetFilters);
    }
  }

  function setBudget(val) {
    filterState.maxBudget = val;
    if (budgetSliderEl) budgetSliderEl.value = val;
    if (budgetValueEl) {
      budgetValueEl.textContent = val >= 100 ? 'Будь-який ($100+)' : `до $${val} / міс`;
    }
    render();
  }

  // Рендеринг кнопок вибору типу результату (Текст, Зображення, Відео, Презентація, Код)
  function renderResultTypePills() {
    const pillsContainer = document.getElementById('result-type-pills-container');
    if (!pillsContainer) return;

    const allServices = getAllServices();

    let html = `
      <button type="button" data-result-all class="result-pill px-3 py-1.5 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 ${filterState.selectedResultTypes.size === 0 ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'}">
        <span>Усі типи</span>
        <span class="px-1.5 py-0.2 rounded-full text-[10px] ${filterState.selectedResultTypes.size === 0 ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}">${allServices.length}</span>
      </button>
    `;

    Object.values(RESULT_TYPES).forEach(typeDef => {
      const isSelected = filterState.selectedResultTypes.has(typeDef.id);
      // Підрахунок кількості
      const count = allServices.filter(s => s.resultTypes.includes(typeDef.id)).length;

      html += `
        <button type="button" data-result-type="${typeDef.id}" class="result-pill px-3 py-1.5 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 ${isSelected ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'}">
          <i data-lucide="${typeDef.icon}" class="w-3.5 h-3.5"></i>
          <span>${typeDef.label}</span>
          <span class="px-1.5 py-0.2 rounded-full text-[10px] ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}">${count}</span>
        </button>
      `;
    });

    pillsContainer.innerHTML = html;

    // Обробники кліків по піллах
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

    if (window.lucide) window.lucide.createIcons();
  }

  // Фільтрація списку
  function getFilteredServices() {
    const all = getAllServices();

    return all.filter(service => {
      // 1. Фільтр за типом результату
      if (filterState.selectedResultTypes.size > 0) {
        const hasMatchingType = service.resultTypes.some(t => filterState.selectedResultTypes.has(t));
        if (!hasMatchingType) return false;
      }

      // 2. Фільтр за завданням
      if (filterState.selectedTask !== 'all') {
        if (!service.tasks.includes(filterState.selectedTask)) return false;
      }

      // 3. Фільтр за бюджетом
      if (filterState.maxBudget < 100) {
        if (service.monthlyPrice > filterState.maxBudget) return false;
      }

      // 4. Фільтр за наявністю безкоштовного тарифу
      if (filterState.freeTierType === 'free') {
        if (service.freeTierType !== 'free') return false;
      } else if (filterState.freeTierType === 'freemium') {
        if (!service.hasFreeTier) return false;
      } else if (filterState.freeTierType === 'paid') {
        if (service.hasFreeTier) return false;
      }

      // 5. Пошук за текстом
      if (filterState.searchQuery) {
        const q = filterState.searchQuery;
        const matchesName = service.name.toLowerCase().includes(q);
        const matchesTagline = service.tagline.toLowerCase().includes(q);
        const matchesDesc = service.description.toLowerCase().includes(q);
        const matchesPros = service.pros.some(p => p.toLowerCase().includes(q));
        if (!matchesName && !matchesTagline && !matchesDesc && !matchesPros) return false;
      }

      return true;
    });
  }

  // Сортування результатів
  function sortServices(services) {
    const sorted = [...services];
    switch (filterState.sortBy) {
      case 'rating':
        return sorted.sort((a, b) => b.rating - a.rating);
      case 'price-asc':
        return sorted.sort((a, b) => a.monthlyPrice - b.monthlyPrice);
      case 'price-desc':
        return sorted.sort((a, b) => b.monthlyPrice - a.monthlyPrice);
      case 'name':
        return sorted.sort((a, b) => a.name.localeCompare(b.name, 'uk'));
      case 'popularity':
      default:
        return sorted.sort((a, b) => b.popularity - a.popularity);
    }
  }

  // Оновлення активних плашок фільтрів (Active tags)
  function renderActiveChips() {
    if (!activeChipsEl) return;

    const chips = [];

    // Типи результату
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

    // Завдання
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

    // Бюджет
    if (filterState.maxBudget < 100) {
      chips.push({
        label: `Бюджет: до $${filterState.maxBudget}/міс`,
        remove: () => {
          setBudget(100);
        }
      });
    }

    // Тариф
    if (filterState.freeTierType !== 'all') {
      const freeTierDef = window.AIWorkshopData.FREE_TIER_TYPES[filterState.freeTierType];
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

    // Пошук
    if (filterState.searchQuery) {
      chips.push({
        label: `Пошук: "${escapeHtml(filterState.searchQuery)}"`,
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
        <span class="text-slate-500 font-medium">Активні фільтри:</span>
        ${chips.map((chip, idx) => `
          <button type="button" data-chip-idx="${idx}" class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 rounded-lg hover:bg-rose-50 hover:text-rose-600 transition group border border-indigo-200 dark:border-indigo-900/60">
            <span>${chip.label}</span>
            <i data-lucide="x" class="w-3.5 h-3.5 text-indigo-400 group-hover:text-rose-500"></i>
          </button>
        `).join('')}
        <button type="button" id="clear-all-chips" class="text-xs text-rose-500 hover:text-rose-700 underline font-semibold ml-2">Скинути всі</button>
      </div>
    `;

    chips.forEach((chip, idx) => {
      const btn = activeChipsEl.querySelector(`[data-chip-idx="${idx}"]`);
      if (btn) btn.addEventListener('click', chip.remove);
    });

    const clearAllBtn = activeChipsEl.querySelector('#clear-all-chips');
    if (clearAllBtn) clearAllBtn.addEventListener('click', resetFilters);

    if (window.lucide) window.lucide.createIcons();
  }

  // Скидання всіх фільтрів до замовчування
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

  // Застосування параметрів з квіза до фільтра каталогу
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
      filterState.maxBudget = params.maxBudget;
      if (budgetSliderEl) budgetSliderEl.value = params.maxBudget;
      if (budgetValueEl) {
        budgetValueEl.textContent = params.maxBudget >= 100 ? 'Будь-який ($100+)' : `до $${params.maxBudget} / міс`;
      }
    }
    if (params.freeTierType) {
      filterState.freeTierType = params.freeTierType;
      const radio = document.querySelector(`input[name="freeTierFilter"][value="${params.freeTierType}"]`);
      if (radio) radio.checked = true;
    }

    renderResultTypePills();
    render();

    // Плавний скрол до каталогу
    const catalogSection = document.getElementById('catalog');
    if (catalogSection) {
      catalogSection.scrollIntoView({ behavior: 'smooth' });
    }
  }

  // Головна функція рендерингу карток
  function render() {
    if (!containerEl) return;

    const filtered = getFilteredServices();
    const sorted = sortServices(filtered);

    // Оновлення лічильника
    if (countEl) {
      countEl.textContent = sorted.length;
    }

    renderActiveChips();

    // Якщо нічого не знайдено (Empty State)
    if (sorted.length === 0) {
      containerEl.innerHTML = `
        <div class="col-span-full py-16 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
          <div class="w-20 h-20 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <i data-lucide="search-x" class="w-10 h-10"></i>
          </div>
          <h4 class="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">За вашим запитом нічого не знайдено</h4>
          <p class="text-slate-600 dark:text-slate-400 text-sm max-w-md mx-auto mb-6">
            Спробуйте пом'якшити критерії: збільшити максимальний бюджет, увімкнути інші типи результатів або очистити пошуковий рядок.
          </p>
          <button onclick="AIWorkshopCatalog.resetFilters()" class="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition shadow-lg hover:shadow-indigo-500/25">
            Скинути всі фільтри
          </button>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    // Налаштування класів сітки або списку
    if (currentViewMode === 'list') {
      containerEl.className = 'flex flex-col space-y-4';
    } else {
      containerEl.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6';
    }

    // Рендеринг списку карток
    const favorites = window.AIWorkshopFavorites.getFavorites();
    const compareList = window.AIWorkshopFavorites.getCompareList();

    let html = '';
    sorted.forEach(service => {
      const isFav = favorites.includes(service.id);
      const isComp = compareList.includes(service.id);

      const safeName = window.escapeHtml(service.name);
      const safeTagline = window.escapeHtml(service.tagline);
      const safeDesc = window.escapeHtml(service.description);
      const safePriceLabel = window.escapeHtml(service.priceLabel);
      const safeFreeTierDetails = window.escapeHtml(service.freeTierDetails);

      if (currentViewMode === 'list') {
        // Рендеринг у вигляді рядка (List View)
        html += `
          <article class="clay-card rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition relative overflow-hidden group">
            <div class="flex items-start gap-4 flex-grow">
              ${window.AIWorkshopData.renderServiceBadge(service, 'w-12 h-12 rounded-2xl')}
              <div class="space-y-1">
                <div class="flex items-center gap-2 flex-wrap">
                  <h4 class="font-bold text-slate-900 dark:text-white text-base group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                    ${safeName}
                  </h4>
                  <span class="text-xs font-bold text-amber-500">★ ${service.rating}</span>
                  <span class="text-xs text-slate-400">•</span>
                  <span class="text-xs font-bold ${service.monthlyPrice === 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-300'}">
                    ${safePriceLabel}
                  </span>
                </div>
                <p class="text-xs text-slate-600 dark:text-slate-300 line-clamp-1">${safeDesc}</p>
                <div class="flex flex-wrap gap-1.5 pt-1">
                  ${service.resultTypes.map(rt => {
                    const def = RESULT_TYPES[rt];
                    return `<span class="px-2 py-0.5 rounded text-[11px] font-semibold badge-${rt}">${def ? def.label : rt}</span>`;
                  }).join('')}
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800">
              <button type="button" data-compare-id="${service.id}" onclick="AIWorkshopFavorites.toggleCompare('${service.id}')" class="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition ${isComp ? 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50' : 'text-slate-400'}" title="Порівняти">
                <i data-lucide="scale" class="w-4 h-4"></i>
              </button>
              <button type="button" data-fav-id="${service.id}" onclick="AIWorkshopFavorites.toggleFavorite('${service.id}')" class="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition ${isFav ? 'text-rose-500 bg-rose-50 dark:bg-rose-950/50' : 'text-slate-400'}" title="В обране">
                <i data-lucide="heart" class="w-4 h-4 ${isFav ? 'fill-rose-500' : ''}"></i>
              </button>
              <button type="button" onclick="AIWorkshopModal.open('${service.id}')" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl transition flex items-center gap-1.5 shadow-sm">
                <span>Деталі</span>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </article>
        `;
      } else {
        // Рендеринг у вигляді сітки (Grid View)
        html += `
          <article class="clay-card rounded-2xl p-5 flex flex-col justify-between transition relative overflow-hidden group">
            <div>
              <div class="flex items-start justify-between gap-3 mb-3">
                <div class="flex items-center gap-3">
                  ${window.AIWorkshopData.renderServiceBadge(service, 'w-11 h-11 rounded-2xl')}
                  <div>
                    <h4 class="font-bold text-slate-900 dark:text-white text-base group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition leading-snug">
                      ${safeName}
                    </h4>
                    <div class="flex items-center gap-2 mt-0.5">
                      <span class="inline-flex items-center gap-1 text-xs font-bold text-amber-500">
                        ★ ${service.rating}
                      </span>
                      <span class="text-xs text-slate-400">•</span>
                      <span class="text-xs font-semibold ${service.monthlyPrice === 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-300'}">
                        ${safePriceLabel}
                      </span>
                    </div>
                  </div>
                </div>

                <div class="flex items-center gap-1 shrink-0">
                  <button type="button" data-compare-id="${service.id}" onclick="AIWorkshopFavorites.toggleCompare('${service.id}')" class="p-2 rounded-lg border border-slate-200 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-800 transition ${isComp ? 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50' : 'text-slate-400'}" title="${isComp ? 'Видалити з порівняння' : 'Додати до порівняння'}" aria-label="Порівняти">
                    <i data-lucide="scale" class="w-4 h-4"></i>
                  </button>
                  <button type="button" data-fav-id="${service.id}" onclick="AIWorkshopFavorites.toggleFavorite('${service.id}')" class="p-2 rounded-lg border border-slate-200 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-800 transition ${isFav ? 'text-rose-500 bg-rose-50 dark:bg-rose-950/50' : 'text-slate-400'}" title="${isFav ? 'Видалити з обраного' : 'Додати в обране'}" aria-label="В обране">
                    <i data-lucide="heart" class="w-4 h-4 ${isFav ? 'fill-rose-500' : ''}"></i>
                  </button>
                </div>
              </div>

              <p class="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2 italic line-clamp-1">
                "${safeTagline}"
              </p>
              <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4 line-clamp-2">
                ${safeDesc}
              </p>

              <div class="flex flex-wrap gap-1.5 mb-3">
                ${service.resultTypes.map(rt => {
                  const def = RESULT_TYPES[rt];
                  return `<span class="px-2 py-0.5 rounded-md text-[11px] font-semibold badge-${rt}">${def ? def.label : rt}</span>`;
                }).join('')}
              </div>

              <div class="text-[11px] py-1 px-2.5 rounded-lg mb-4 flex items-center gap-1.5 ${service.hasFreeTier ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'}">
                <i data-lucide="${service.hasFreeTier ? 'gift' : 'lock'}" class="w-3.5 h-3.5 shrink-0"></i>
                <span class="truncate">${service.hasFreeTier ? safeFreeTierDetails : 'Тільки платна підписка'}</span>
              </div>
            </div>

            <div class="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 mt-2">
              <button type="button" onclick="AIWorkshopModal.open('${service.id}')" class="px-3.5 py-1.5 bg-slate-100 hover:bg-indigo-600 hover:text-white dark:bg-slate-800 dark:hover:bg-indigo-600 text-slate-800 dark:text-slate-200 font-semibold text-xs rounded-xl transition flex items-center gap-1.5">
                <span>Детальніше</span>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </button>

              <a href="${service.url}" target="_blank" rel="noopener noreferrer" class="p-2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition" title="Офіційний сайт" aria-label="Офіційний сайт">
                <i data-lucide="external-link" class="w-4 h-4"></i>
              </a>
            </div>
          </article>
        `;
      }
    });

    containerEl.innerHTML = html;
    if (window.lucide) window.lucide.createIcons();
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
