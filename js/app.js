/**
 * ===================================================================
 * ШІ-МАЙСТЕРНЯ (AI WORKSHOP) — ГОЛОВНИЙ ОРКЕСТРАТОР ДОДАТКУ (APP.JS)
 * ===================================================================
 * Асинхронно очікує завантаження data/tools.json, ініціалізує всі
 * модулі, веб-аналітику та глобальні сповіщення (Toasts) з XSS-захистом.
 */

// Глобальна система швидких сповіщень (Toast Notifications) без XSS-ризику
window.showToast = function(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  const icons = {
    success: 'check-circle-2',
    error: 'alert-triangle',
    warning: 'alert-circle',
    info: 'info'
  };
  const colors = {
    success: 'bg-emerald-600 text-white shadow-emerald-500/20',
    error: 'bg-rose-600 text-white shadow-rose-500/20',
    warning: 'bg-amber-600 text-white shadow-amber-500/20',
    info: 'bg-indigo-600 text-white shadow-indigo-500/20'
  };

  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  toast.className = `flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl text-xs font-semibold toast-in pointer-events-auto max-w-sm ${colors[type] || colors.info}`;

  const iconEl = document.createElement('i');
  iconEl.setAttribute('data-lucide', icons[type] || 'info');
  iconEl.className = 'w-4 h-4 shrink-0';

  const textEl = document.createElement('span');
  textEl.className = 'leading-snug';
  textEl.textContent = String(message ?? '');

  toast.appendChild(iconEl);
  toast.appendChild(textEl);
  container.appendChild(toast);

  if (window.lucide) {
    window.lucide.createIcons({ nodes: [toast] });
  }

  setTimeout(() => {
    toast.classList.remove('toast-in');
    toast.classList.add('toast-out');
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }, 3200);
};

// Запуск усіх компонентів після завантаження DOM та JSON-бази
document.addEventListener('DOMContentLoaded', async () => {
  try {
    // 1. Тема та навігація (ініціалізуються миттєво)
    if (window.AIWorkshopTheme) {
      window.AIWorkshopTheme.init();
    }

    // 2. Веб-аналітика
    if (window.AIWorkshopAnalytics) {
      window.AIWorkshopAnalytics.init();
    }

    // 3. Асинхронне завантаження бази ШІ-сервісів із data/tools.json (fetch/async-await)
    if (window.AIWorkshopData && typeof window.AIWorkshopData.ready === 'function') {
      await window.AIWorkshopData.ready();
    }

    // 4. Ініціалізація каталогу, майстра підбору, форм і лічильників
    if (window.AIWorkshopCatalog) {
      window.AIWorkshopCatalog.init();
    }
    if (window.AIWorkshopWizard) {
      window.AIWorkshopWizard.init();
    }
    if (window.AIWorkshopForm) {
      window.AIWorkshopForm.init();
    }
    if (window.AIWorkshopFeedback) {
      window.AIWorkshopFeedback.init();
    }
    if (window.AIWorkshopFavorites) {
      window.AIWorkshopFavorites.updateCounters();
    }

    // 5. Сигнал для сторінкових ініціалізаторів (Swiper, Compare, Favorites)
    document.dispatchEvent(new CustomEvent('aiworkshop:ready'));

    // 6. Ініціалізація векторних іконок Lucide
    if (window.lucide) {
      window.lucide.createIcons();
    }
  } catch (err) {
    console.error('Помилка ініціалізації ШІ-майстерні:', err);
  }
});
