/**
 * ===================================================================
 * ШІ-МАЙСТЕРНЯ (AI WORKSHOP) — БАЗА ДАНИХ ТА ЗАВАНТАЖЕННЯ JSON
 * ===================================================================
 * Асинхронно завантажує каталог 24 перевірених ШІ-інструментів із
 * локального файлу data/tools.json за допомогою Fetch API (async/await),
 * надає словники категорій та спільні утиліти XSS-безпеки.
 */

const RESULT_TYPES = {
  text: {
    id: 'text',
    label: 'Текст',
    icon: 'file-text',
    color: 'emerald',
    description: 'Копірайтинг, аналітика, статті, документація, переклад'
  },
  image: {
    id: 'image',
    label: 'Зображення',
    icon: 'image',
    color: 'indigo',
    description: 'Ілюстрації, концепт-арт, логотипи, фотореалізм, вектор'
  },
  video: {
    id: 'video',
    label: 'Відео',
    icon: 'video',
    color: 'rose',
    description: 'Генерація роликів, цифрові аватари, монтаж, анімація'
  },
  presentation: {
    id: 'presentation',
    label: 'Презентація',
    icon: 'presentation',
    color: 'amber',
    description: 'Слайди, пітч-деки, інтерактивні візуальні звіти'
  },
  code: {
    id: 'code',
    label: 'Код',
    icon: 'code-2',
    color: 'cyan',
    description: 'Програмування, верстка, архітектура, дебаг, автодоповнення'
  }
};

const TASKS = {
  learning: { id: 'learning', label: 'Навчання та дослідження', icon: 'compass' },
  copywriting: { id: 'copywriting', label: 'Копірайтинг і тексти', icon: 'pen-tool' },
  design: { id: 'design', label: 'Дизайн та генерація артів', icon: 'palette' },
  video: { id: 'video', label: 'Створення та монтаж відео', icon: 'film' },
  programming: { id: 'programming', label: 'Програмування та розробка', icon: 'terminal' },
  presentation: { id: 'presentation', label: 'Створення презентацій', icon: 'layout' },
  analytics: { id: 'analytics', label: 'Аналітика та документи', icon: 'bar-chart-3' }
};

const FREE_TIER_TYPES = {
  all: { id: 'all', label: 'Усі тарифи' },
  free: { id: 'free', label: 'Повністю безкоштовні (100% Free)' },
  freemium: { id: 'freemium', label: 'Freemium / Безкоштовний тріал' },
  paid: { id: 'paid', label: 'Лише платні' }
};

const STORAGE_KEYS = {
  customServices: 'ai_workshop_custom_services',
  favorites: 'ai_workshop_favorites',
  compare: 'ai_workshop_compare',
  theme: 'ai_workshop_theme',
  userNotes: 'ai_workshop_user_notes'
};

let baseServices = [];
let loadPromise = null;

// Асинхронне завантаження бази з data/tools.json
async function loadServices() {
  if (baseServices.length > 0) return baseServices;

  try {
    const response = await fetch('data/tools.json', { cache: 'no-cache' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} під час завантаження data/tools.json`);
    }
    const parsed = await response.json();
    if (!Array.isArray(parsed)) {
      throw new Error('Некоректний формат data/tools.json');
    }
    baseServices = parsed;
    return baseServices;
  } catch (err) {
    // Резервний механізм виключно для відкриття напряму через file:/// (CORS-обмеження браузера)
    if (window.AI_TOOLS_FALLBACK && Array.isArray(window.AI_TOOLS_FALLBACK)) {
      baseServices = window.AI_TOOLS_FALLBACK;
      return baseServices;
    }
    try {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'data/tools-fallback.js';
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
      });
      if (Array.isArray(window.AI_TOOLS_FALLBACK)) {
        baseServices = window.AI_TOOLS_FALLBACK;
        return baseServices;
      }
    } catch (fallbackErr) {
      console.error('Не вдалося завантажити дані ШІ-каталогу:', err, fallbackErr);
    }
    return baseServices;
  }
}

function ready() {
  if (!loadPromise) {
    loadPromise = loadServices();
  }
  return loadPromise;
}

function getStoredCustomServices() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.customServices);
    const parsed = data ? JSON.parse(data) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function getAllAvailableServices() {
  return [...getStoredCustomServices(), ...baseServices];
}

function getServiceById(id) {
  return getAllAvailableServices().find(s => s.id === id) || null;
}

function getResultTypeCounts() {
  const all = getAllAvailableServices();
  const counts = {};
  Object.keys(RESULT_TYPES).forEach(key => {
    counts[key] = all.filter(s => Array.isArray(s.resultTypes) && s.resultTypes.includes(key)).length;
  });
  return counts;
}

// Екранування HTML для захисту від XSS (Cross-Site Scripting)
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Перевірка безпечності URL (заборона javascript: та data: у href)
function sanitizeUrl(url) {
  if (typeof url !== 'string') return '#';
  const trimmed = url.trim();
  if (/^https?:\/\/[^\s<>"{}|\\^`[\]]+$/i.test(trimmed)) {
    return escapeHtml(trimmed);
  }
  return '#';
}

// Перевірка валідності HEX-кольору для inline style
function sanitizeHexColor(color) {
  if (typeof color === 'string' && /^#[0-9A-Fa-f]{3,8}$/.test(color.trim())) {
    return color.trim();
  }
  return '#4F46E5';
}

function renderServiceIcon(service, sizeClass = 'w-6 h-6') {
  if (service && typeof service.iconSvg === 'string' && service.iconSvg.trim().startsWith('<svg')) {
    return service.iconSvg.replace(/class="[^"]*"/, `class="${escapeHtml(sizeClass)} shrink-0"`);
  }
  const initial = escapeHtml((service?.name || 'S').trim().charAt(0).toUpperCase() || 'S');
  return `<span class="font-extrabold text-white text-base leading-none">${initial}</span>`;
}

function renderServiceBadge(service, containerClass = 'w-12 h-12 rounded-2xl') {
  const bg = sanitizeHexColor(service?.badgeColor);
  const icon = renderServiceIcon(service, 'w-6 h-6');
  return `<div class="${escapeHtml(containerClass)} flex items-center justify-center text-white shadow-md shrink-0 transition-transform group-hover:scale-105" style="background-color: ${bg}" aria-hidden="true">${icon}</div>`;
}

window.escapeHtml = escapeHtml;
window.AIWorkshopData = {
  RESULT_TYPES,
  TASKS,
  FREE_TIER_TYPES,
  STORAGE_KEYS,
  ready,
  getStoredCustomServices,
  getAllAvailableServices,
  getServiceById,
  getResultTypeCounts,
  escapeHtml,
  sanitizeUrl,
  sanitizeHexColor,
  renderServiceIcon,
  renderServiceBadge
};
