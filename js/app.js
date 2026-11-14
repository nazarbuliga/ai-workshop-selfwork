/**
 * ===================================================================
 * ШІ-МАЙСТЕРНЯ (AI WORKSHOP) — ГОЛОВНИЙ ОРКЕСТРАТОР ДОДАТКУ (APP.JS)
 * ===================================================================
 * Координує ініціалізацію модулів, глобальні спливаючі сповіщення
 * (Toasts) та підключення векторних іконок Lucide.
 */

// Глобальна система швидких сповіщень (Toast Notifications)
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

  toast.className = `flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl text-xs font-semibold toast-in pointer-events-auto max-w-sm ${colors[type] || colors.info}`;
  toast.innerHTML = `
    <i data-lucide="${icons[type] || 'info'}" class="w-4 h-4 shrink-0"></i>
    <span class="leading-snug">${message}</span>
  `;

  container.appendChild(toast);
  if (window.lucide) window.lucide.createIcons();

  // Автоматичне видалення через 3.2 сек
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

// Запуск усіх компонентів після завантаження сторінки
document.addEventListener('DOMContentLoaded', () => {
  try {
    // 1. Ініціалізація теми та інтерфейсу
    if (window.AIWorkshopTheme) {
      window.AIWorkshopTheme.init();
    }

    // 2. Ініціалізація каталогу та фільтрів
    if (window.AIWorkshopCatalog) {
      window.AIWorkshopCatalog.init();
    }

    // 3. Ініціалізація майстра підбору (квіза)
    if (window.AIWorkshopWizard) {
      window.AIWorkshopWizard.init();
    }

    // 4. Ініціалізація форми пропозицій нового ШІ
    if (window.AIWorkshopForm) {
      window.AIWorkshopForm.init();
    }

    // 5. Оновлення лічильників обраного та порівняння
    if (window.AIWorkshopFavorites) {
      window.AIWorkshopFavorites.updateCounters();
    }

    // 6. Ініціалізація Lucide Icons
    if (window.lucide) {
      window.lucide.createIcons();
    }

    console.log('✅ ШІ-майстерня: Усі модулі успішно завантажено та активовано!');
  } catch (err) {
    console.error('Помилка ініціалізації ШІ-майстерні:', err);
  }
});
