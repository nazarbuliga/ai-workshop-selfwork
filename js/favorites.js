/**
 * ===================================================================
 * ШІ-МАЙСТЕРНЯ (AI WORKSHOP) — СИСТЕМА ОБРАНОГО ТА ПОРІВНЯННЯ
 * ===================================================================
 * Керує списками «Обране» та «Порівняння» через localStorage,
 * синхронізує лічильники у шапці та між вкладками браузера.
 */

window.AIWorkshopFavorites = (function() {
  const KEYS = window.AIWorkshopData.STORAGE_KEYS;

  function getStoredList(key) {
    try {
      const data = localStorage.getItem(key);
      const parsed = data ? JSON.parse(data) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error('Помилка читання localStorage:', e);
      return [];
    }
  }

  function saveStoredList(key, list) {
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch (e) {
      console.error('Помилка запису в localStorage:', e);
    }
  }

  let favorites = getStoredList(KEYS.favorites);
  let compareList = getStoredList(KEYS.compare);

  function updateCounters() {
    favorites = getStoredList(KEYS.favorites);
    compareList = getStoredList(KEYS.compare);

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

    document.querySelectorAll('[data-fav-id]').forEach(btn => {
      const id = btn.getAttribute('data-fav-id');
      const isFav = favorites.includes(id);
      btn.classList.toggle('text-rose-600', isFav);
      btn.classList.toggle('bg-rose-50', isFav);
      btn.classList.toggle('dark:bg-rose-950/40', isFav);
      btn.classList.toggle('text-slate-500', !isFav);
      btn.setAttribute('aria-pressed', isFav ? 'true' : 'false');
      btn.setAttribute('aria-label', isFav ? 'Видалити з обраного' : 'Додати в обране');
      btn.title = isFav ? 'Видалити з обраного' : 'Додати в обране';
      const icon = btn.querySelector('svg, i');
      if (icon) {
        icon.classList.toggle('fill-rose-500', isFav);
      }
    });

    document.querySelectorAll('[data-compare-id]').forEach(btn => {
      const id = btn.getAttribute('data-compare-id');
      const isComp = compareList.includes(id);
      btn.classList.toggle('text-indigo-600', isComp);
      btn.classList.toggle('bg-indigo-50', isComp);
      btn.classList.toggle('dark:bg-indigo-950/40', isComp);
      btn.classList.toggle('text-slate-500', !isComp);
      btn.setAttribute('aria-pressed', isComp ? 'true' : 'false');
      btn.setAttribute('aria-label', isComp ? 'Видалити з порівняння' : 'Додати до порівняння');
      btn.title = isComp ? 'Видалити з порівняння' : 'Додати до порівняння';
    });
  }

  function toggleFavorite(id) {
    const service = window.AIWorkshopData.getServiceById(id);
    if (!service) return;

    favorites = getStoredList(KEYS.favorites);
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

  function toggleCompare(id) {
    const service = window.AIWorkshopData.getServiceById(id);
    if (!service) return;

    compareList = getStoredList(KEYS.compare);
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

  function setCompareList(ids) {
    const validIds = ids
      .filter((id, idx, arr) => arr.indexOf(id) === idx && window.AIWorkshopData.getServiceById(id))
      .slice(0, 4);
    compareList = validIds;
    saveStoredList(KEYS.compare, compareList);
    updateCounters();
    return validIds;
  }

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

  window.addEventListener('storage', (e) => {
    if (e.key === KEYS.favorites || e.key === KEYS.compare) {
      updateCounters();
      document.dispatchEvent(new CustomEvent('aiworkshop:storage'));
    }
  });

  return {
    getFavorites: () => getStoredList(KEYS.favorites),
    getCompareList: () => getStoredList(KEYS.compare),
    toggleFavorite,
    toggleCompare,
    setCompareList,
    clearFavorites,
    clearCompare,
    updateCounters
  };
})();
