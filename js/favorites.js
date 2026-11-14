/**
 * ===================================================================
 * ШІ-МАЙСТЕРНЯ (AI WORKSHOP) — СИСТЕМА ОБРАНОГО ТА ПОРІВНЯННЯ
 * ===================================================================
 * Зберігає списки в localStorage, оновлює бейджі в шапці сайту
 * та рендерить інтерактивну порівняльну таблицю.
 */

window.AIWorkshopFavorites = (function() {
  const KEYS = window.AIWorkshopData.STORAGE_KEYS;
  const esc = window.escapeHtml || (s => String(s ?? ''));

  // Отримання списку ID з localStorage
  function getStoredList(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Помилка читання localStorage:', e);
      return [];
    }
  }

  // Збереження списку в localStorage
  function saveStoredList(key, list) {
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch (e) {
      console.error('Помилка запису в localStorage:', e);
    }
  }

  let favorites = getStoredList(KEYS.favorites);
  let compareList = getStoredList(KEYS.compare);

  // Оновлення лічильників у хедері
  function updateCounters() {
    const favCountEl = document.getElementById('fav-count');
    const compareCountEl = document.getElementById('compare-count');

    if (favCountEl) {
      favCountEl.textContent = favorites.length;
      favCountEl.classList.toggle('hidden', favorites.length === 0);
    }

    if (compareCountEl) {
      compareCountEl.textContent = compareList.length;
      compareCountEl.classList.toggle('hidden', compareList.length === 0);
    }

    // Оновлення стану кнопок на картках
    document.querySelectorAll('[data-fav-id]').forEach(btn => {
      const id = btn.getAttribute('data-fav-id');
      const isFav = favorites.includes(id);
      btn.classList.toggle('text-rose-500', isFav);
      btn.classList.toggle('bg-rose-50', isFav);
      btn.classList.toggle('dark:bg-rose-950/40', isFav);
      btn.setAttribute('aria-label', isFav ? 'Видалити з обраного' : 'Додати в обране');
      btn.title = isFav ? 'Видалити з обраного' : 'Додати в обране';
    });

    document.querySelectorAll('[data-compare-id]').forEach(btn => {
      const id = btn.getAttribute('data-compare-id');
      const isComp = compareList.includes(id);
      btn.classList.toggle('text-indigo-600', isComp);
      btn.classList.toggle('bg-indigo-50', isComp);
      btn.classList.toggle('dark:bg-indigo-950/40', isComp);
      btn.setAttribute('aria-label', isComp ? 'Видалити з порівняння' : 'Додати до порівняння');
      btn.title = isComp ? 'Видалити з порівняння' : 'Додати до порівняння';
    });
  }

  // Перемикання обраного
  function toggleFavorite(id) {
    const allServices = window.AIWorkshopCatalog.getAllServices();
    const service = allServices.find(s => s.id === id);
    if (!service) return;

    const index = favorites.indexOf(id);
    if (index > -1) {
      favorites.splice(index, 1);
      window.showToast(`«${service.name}» видалено з обраного`, 'info');
    } else {
      favorites.push(id);
      window.showToast(`«${service.name}» додано в обране!`, 'success');
    }

    saveStoredList(KEYS.favorites, favorites);
    updateCounters();
  }

  // Перемикання порівняння
  function toggleCompare(id) {
    const allServices = window.AIWorkshopCatalog.getAllServices();
    const service = allServices.find(s => s.id === id);
    if (!service) return;

    const index = compareList.indexOf(id);
    if (index > -1) {
      compareList.splice(index, 1);
      window.showToast(`«${service.name}» видалено з порівняння`, 'info');
    } else {
      if (compareList.length >= 4) {
        window.showToast('Одночасно можна порівнювати не більше 4 сервісів', 'warning');
        return;
      }
      compareList.push(id);
      window.showToast(`«${service.name}» додано до порівняння!`, 'success');
    }

    saveStoredList(KEYS.compare, compareList);
    updateCounters();
  }

  // Відкриття модалки порівняння
  function openCompareModal() {
    const modal = document.getElementById('compare-modal');
    const container = document.getElementById('compare-content');
    if (!modal || !container) return;

    const allServices = window.AIWorkshopCatalog.getAllServices();
    const items = compareList.map(id => allServices.find(s => s.id === id)).filter(Boolean);

    if (items.length === 0) {
      container.innerHTML = `
        <div class="text-center py-12">
          <div class="w-16 h-16 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <i data-lucide="scale" class="w-8 h-8"></i>
          </div>
          <h4 class="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">Список порівняння порожній</h4>
          <p class="text-slate-600 dark:text-slate-400 text-sm max-w-sm mx-auto mb-6">
            Додайте від 2 до 4 інструментів зі списку каталогу, натиснувши на іконку терезів на картці.
          </p>
          <button onclick="AIWorkshopFavorites.closeCompareModal()" class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl text-sm transition">
            Перейти до каталогу
          </button>
        </div>
      `;
    } else {
      // Побудова порівняльної таблиці
      let html = `
        <div class="overflow-x-auto pb-4">
          <table class="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr class="border-b border-slate-200 dark:border-slate-700">
                <th class="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider w-40">Параметр</th>
                ${items.map(item => `
                  <th class="p-4 text-center">
                    <div class="font-bold text-slate-900 dark:text-slate-100 text-base mb-1">${esc(item.name)}</div>
                    <div class="text-xs text-indigo-600 dark:text-indigo-400 font-medium mb-2">${esc(item.priceLabel)}</div>
                    <button type="button" onclick="AIWorkshopFavorites.toggleCompare('${item.id}'); AIWorkshopFavorites.openCompareModal();" class="text-xs text-rose-500 hover:text-rose-700 flex items-center justify-center gap-1 mx-auto transition">
                      <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Прибрати
                    </button>
                  </th>
                `).join('')}
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              <tr>
                <td class="p-4 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-800/40">Рейтинг та відгуки</td>
                ${items.map(item => `
                  <td class="p-4 text-center">
                    <span class="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-lg font-bold text-sm">
                      ★ ${item.rating} / 5.0
                    </span>
                    <div class="text-xs text-slate-500 mt-1">Популярність: ${item.popularity}%</div>
                  </td>
                `).join('')}
              </tr>

              <tr>
                <td class="p-4 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-800/40">Ціна (місяць)</td>
                ${items.map(item => `
                  <td class="p-4 text-center font-bold text-slate-800 dark:text-slate-200">
                    ${item.monthlyPrice === 0 ? '<span class="text-emerald-600 dark:text-emerald-400">$0 (Free)</span>' : `$${item.monthlyPrice} / міс`}
                  </td>
                `).join('')}
              </tr>

              <tr>
                <td class="p-4 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-800/40">Безкоштовний план</td>
                ${items.map(item => `
                  <td class="p-4 text-center">
                    <span class="inline-block px-2 py-0.5 rounded text-xs font-semibold mb-1 ${item.hasFreeTier ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}">
                      ${item.hasFreeTier ? 'Доступний' : 'Лише платний'}
                    </span>
                    <p class="text-xs text-slate-600 dark:text-slate-400 mt-1">${esc(item.freeTierDetails)}</p>
                  </td>
                `).join('')}
              </tr>

              <tr>
                <td class="p-4 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-800/40">Типи результату</td>
                ${items.map(item => `
                  <td class="p-4 text-center">
                    <div class="flex flex-wrap gap-1 justify-center">
                      ${item.resultTypes.map(rt => {
                        const def = window.AIWorkshopData.RESULT_TYPES[rt];
                        return `<span class="px-2 py-0.5 rounded-full text-xs font-medium badge-${rt}">${def ? def.label : rt}</span>`;
                      }).join('')}
                    </div>
                  </td>
                `).join('')}
              </tr>

              <tr>
                <td class="p-4 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-800/40">Головні переваги</td>
                ${items.map(item => `
                  <td class="p-4 text-left">
                    <ul class="text-xs space-y-1 text-slate-600 dark:text-slate-300">
                      ${item.pros.map(pro => `<li class="flex items-start gap-1"><span class="text-emerald-500 font-bold">✓</span> ${esc(pro)}</li>`).join('')}
                    </ul>
                  </td>
                `).join('')}
              </tr>

              <tr>
                <td class="p-4 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-800/40">Офіційний сайт</td>
                ${items.map(item => `
                  <td class="p-4 text-center">
                    <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                      Відкрити сайт <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
                    </a>
                  </td>
                `).join('')}
              </tr>
            </tbody>
          </table>
        </div>
      `;
      container.innerHTML = html;
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if (window.lucide) window.lucide.createIcons();
  }

  function closeCompareModal() {
    const modal = document.getElementById('compare-modal');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
  }

  // Відкриття модалки обраного
  function openFavoritesModal() {
    const modal = document.getElementById('favorites-modal');
    const container = document.getElementById('favorites-content');
    if (!modal || !container) return;

    const allServices = window.AIWorkshopCatalog.getAllServices();
    const items = favorites.map(id => allServices.find(s => s.id === id)).filter(Boolean);

    if (items.length === 0) {
      container.innerHTML = `
        <div class="text-center py-12">
          <div class="w-16 h-16 bg-rose-50 dark:bg-rose-900/30 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <i data-lucide="heart" class="w-8 h-8"></i>
          </div>
          <h4 class="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">Список обраного порожній</h4>
          <p class="text-slate-600 dark:text-slate-400 text-sm max-w-sm mx-auto mb-6">
            Додавайте улюблені ШІ-сервіси, натискаючи на серце на картці, щоб швидко повернутися до них у будь-який час.
          </p>
          <button type="button" onclick="AIWorkshopFavorites.closeFavoritesModal()" class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl text-sm transition">
            Перейти до каталогу
          </button>
        </div>
      `;
    } else {
      let html = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${items.map(item => `
            <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 flex flex-col justify-between">
              <div>
                <div class="flex items-start justify-between gap-2 mb-2">
                  <h5 class="font-bold text-slate-900 dark:text-white text-base">${esc(item.name)}</h5>
                  <button type="button" onclick="AIWorkshopFavorites.toggleFavorite('${item.id}'); AIWorkshopFavorites.openFavoritesModal();" class="text-rose-500 hover:text-rose-700 p-1" title="Видалити з обраного">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                  </button>
                </div>
                <p class="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mb-3">${esc(item.tagline)}</p>
                <div class="flex flex-wrap gap-1 mb-3">
                  ${item.resultTypes.map(rt => {
                    const def = window.AIWorkshopData.RESULT_TYPES[rt];
                    return `<span class="px-2 py-0.5 rounded-full text-xs font-medium badge-${rt}">${def ? def.label : rt}</span>`;
                  }).join('')}
                </div>
              </div>
              <div class="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700/60 mt-2">
                <span class="text-xs font-bold text-indigo-600 dark:text-indigo-400">${esc(item.priceLabel)}</span>
                <button type="button" onclick="AIWorkshopFavorites.closeFavoritesModal(); window.AIWorkshopModal.open('${item.id}');" class="text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1">
                  Детальніше <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
      container.innerHTML = html;
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if (window.lucide) window.lucide.createIcons();
  }

  function closeFavoritesModal() {
    const modal = document.getElementById('favorites-modal');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
  }

  // Очищення списків з синхронізацією стану
  function clearFavorites() {
    favorites = [];
    saveStoredList(KEYS.favorites, favorites);
    updateCounters();
  }

  function clearCompare() {
    compareList = [];
    saveStoredList(KEYS.compare, compareList);
    updateCounters();
  }

  // Слухач подій Storage для міжвкладкової синхронізації
  window.addEventListener('storage', (e) => {
    if (e.key === KEYS.favorites) {
      favorites = getStoredList(KEYS.favorites);
      updateCounters();
    } else if (e.key === KEYS.compare) {
      compareList = getStoredList(KEYS.compare);
      updateCounters();
    }
  });

  return {
    getFavorites: () => getStoredList(KEYS.favorites),
    getCompareList: () => getStoredList(KEYS.compare),
    toggleFavorite,
    toggleCompare,
    clearFavorites,
    clearCompare,
    updateCounters,
    openCompareModal,
    closeCompareModal,
    openFavoritesModal,
    closeFavoritesModal
  };
})();
