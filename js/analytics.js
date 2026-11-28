/**
 * ===================================================================
 * ШІ-МАЙСТЕРНЯ (AI WORKSHOP) — ВЕБ-АНАЛІТИКА ТА ТЕЛЕМЕТРІЯ
 * ===================================================================
 * Інтегрує клієнтський трекінг подій (перегляди сторінок, пошукові
 * фільтри, переходи до сервісів) з підтримкою Vercel Web Analytics
 * та локальної статистики без сторонніх cookie.
 */

window.AIWorkshopAnalytics = (function() {
  const ANALYTICS_KEY = 'ai_workshop_analytics';

  function getStats() {
    try {
      const raw = localStorage.getItem(ANALYTICS_KEY);
      return raw ? JSON.parse(raw) : { pageViews: 0, wizardRuns: 0, filterChanges: 0, toolOpens: 0, lastPage: '' };
    } catch (e) {
      return { pageViews: 0, wizardRuns: 0, filterChanges: 0, toolOpens: 0, lastPage: '' };
    }
  }

  function saveStats(stats) {
    try {
      localStorage.setItem(ANALYTICS_KEY, JSON.stringify(stats));
    } catch (e) {
      // Ігноруємо обмеження приватного режиму
    }
  }

  function trackEvent(eventName, payload = {}) {
    const stats = getStats();
    if (eventName === 'page_view') stats.pageViews += 1;
    if (eventName === 'wizard_complete') stats.wizardRuns += 1;
    if (eventName === 'filter_change') stats.filterChanges += 1;
    if (eventName === 'tool_open') stats.toolOpens += 1;
    if (payload.page) stats.lastPage = payload.page;
    saveStats(stats);

    // Передача до Vercel Analytics або Google Analytics (якщо підключені на хостингу)
    if (typeof window.va === 'function') {
      try {
        window.va('event', { name: eventName, data: payload });
      } catch (e) {}
    }
    if (typeof window.gtag === 'function') {
      try {
        window.gtag('event', eventName, payload);
      } catch (e) {}
    }
  }

  function init() {
    const pageName = window.location.pathname.split('/').pop() || 'index.html';
    trackEvent('page_view', { page: pageName });

    // Автоматичне підключення Vercel Web Analytics при роботі на *.vercel.app
    if (window.location.hostname.endsWith('vercel.app')) {
      const s = document.createElement('script');
      s.src = '/_vercel/insights/script.js';
      s.defer = true;
      document.head.appendChild(s);
    }
  }

  return {
    init,
    trackEvent,
    getStats
  };
})();
