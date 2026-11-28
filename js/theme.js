/**
 * ===================================================================
 * ШІ-МАЙСТЕРНЯ (AI WORKSHOP) — ТЕМА, НАВІГАЦІЯ ТА КНОПКА «ВГОРУ»
 * ===================================================================
 * Керує перемиканням світлої/темної теми з localStorage,
 * доступним мобільним меню (bottom-sheet) та плавною прокруткою.
 */

window.AIWorkshopTheme = (function() {
  const THEME_KEY = 'ai_workshop_theme';

  function init() {
    initTheme();
    initMobileMenu();
    initScrollToTop();
    initSmoothAnchors();
  }

  function initTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    updateThemeIcons();

    document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
      btn.addEventListener('click', toggleTheme);
    });
  }

  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle('dark');
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch (e) {}
    updateThemeIcons();
    if (window.showToast) {
      window.showToast(`Увімкнено ${isDark ? 'темну' : 'світлу'} тему`, 'info');
    }
  }

  function updateThemeIcons() {
    const isDark = document.documentElement.classList.contains('dark');
    document.querySelectorAll('.theme-icon-sun').forEach(el => {
      el.classList.toggle('hidden', !isDark);
    });
    document.querySelectorAll('.theme-icon-moon').forEach(el => {
      el.classList.toggle('hidden', isDark);
    });
    document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    });
  }

  function initMobileMenu() {
    const toggleBtn = document.getElementById('mobile-menu-btn');
    const menuEl = document.getElementById('mobile-menu-drawer');
    const closeBtn = document.getElementById('mobile-menu-close');

    if (!toggleBtn || !menuEl) return;

    function openMenu() {
      menuEl.classList.remove('hidden');
      menuEl.classList.add('flex');
      document.body.classList.add('overflow-hidden');
      toggleBtn.setAttribute('aria-expanded', 'true');
      if (closeBtn) closeBtn.focus();
    }

    function closeMenu() {
      menuEl.classList.add('hidden');
      menuEl.classList.remove('flex');
      document.body.classList.remove('overflow-hidden');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }

    toggleBtn.addEventListener('click', openMenu);
    if (closeBtn) closeBtn.addEventListener('click', closeMenu);

    menuEl.addEventListener('click', (e) => {
      if (e.target === menuEl) closeMenu();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menuEl.classList.contains('hidden')) {
        closeMenu();
        toggleBtn.focus();
      }
    });

    menuEl.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMenu);
    });
  }

  function initScrollToTop() {
    const btn = document.getElementById('scroll-to-top');
    if (!btn) return;

    const updateVisibility = () => {
      if (window.scrollY > 400) {
        btn.classList.add('visible');
      } else {
        btn.classList.remove('visible');
      }
    };

    window.addEventListener('scroll', updateVisibility, { passive: true });
    updateVisibility();

    btn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  function initSmoothAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        const targetId = this.getAttribute('href');
        if (!targetId || targetId === '#') return;

        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          e.preventDefault();
          targetEl.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      });
    });
  }

  return {
    init,
    toggleTheme
  };
})();
