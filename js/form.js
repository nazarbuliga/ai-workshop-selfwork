/**
 * ===================================================================
 * ШІ-МАЙСТЕРНЯ (AI WORKSHOP) — ВАЛІДАЦІЯ ТА ДОДАВАННЯ НОВОГО ШІ
 * ===================================================================
 * Забезпечує комплексну клієнтську валідацію полів форми за допомогою
 * регулярних виразів (RegExp), збереження в localStorage та миттєве
 * відображення нового сервісу в живому каталозі.
 */

window.AIWorkshopForm = (function() {
  const { STORAGE_KEYS } = window.AIWorkshopData;

  const URL_REGEX = /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/;

  let formEl = null;

  function init() {
    formEl = document.getElementById('suggest-tool-form');
    if (!formEl) return;

    formEl.addEventListener('submit', handleSubmit);

    // Валідація "на льоту" при втраті фокусу (blur)
    formEl.querySelectorAll('input, select, textarea').forEach(input => {
      input.addEventListener('blur', () => validateField(input));
      input.addEventListener('input', () => {
        if (input.classList.contains('border-rose-500')) {
          validateField(input);
        }
      });
    });
  }

  function showError(fieldId, errorMsg) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(`${fieldId}-error`);

    if (field) {
      field.classList.remove('border-slate-200', 'dark:border-slate-700', 'border-emerald-500');
      field.classList.add('border-rose-500', 'ring-1', 'ring-rose-500');
    }
    if (errorEl) {
      errorEl.textContent = errorMsg;
      errorEl.classList.remove('hidden');
    }
  }

  function clearError(fieldId) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(`${fieldId}-error`);

    if (field) {
      field.classList.remove('border-rose-500', 'ring-1', 'ring-rose-500');
      field.classList.add('border-slate-200', 'dark:border-slate-700');
    }
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
    }
  }

  function validateField(input) {
    const id = input.id;
    const val = input.value.trim();

    if (id === 'tool-name') {
      if (val.length < 2) {
        showError(id, 'Назва має містити щонайменше 2 символи');
        return false;
      }
      clearError(id);
      return true;
    }

    if (id === 'tool-url') {
      if (!val) {
        showError(id, 'Введіть веб-адресу сервісу');
        return false;
      }
      if (!URL_REGEX.test(val)) {
        showError(id, 'Введіть коректну URL-адресу з протоколом (наприклад, https://example.com)');
        return false;
      }
      clearError(id);
      return true;
    }

    if (id === 'tool-tagline') {
      if (val.length < 5) {
        showError(id, 'Слоган має містити щонайменше 5 символів');
        return false;
      }
      clearError(id);
      return true;
    }

    if (id === 'tool-price') {
      if (val === '' || isNaN(val) || Number(val) < 0) {
        showError(id, 'Вкажіть коректну щомісячну вартість (число від 0)');
        return false;
      }
      clearError(id);
      return true;
    }

    if (id === 'tool-free-details') {
      if (val.length < 5) {
        showError(id, 'Опишіть умови безкоштовного тарифу (від 5 символів)');
        return false;
      }
      clearError(id);
      return true;
    }

    if (id === 'tool-desc') {
      if (val.length < 20) {
        showError(id, 'Опис має бути інформативним (від 20 символів)');
        return false;
      }
      clearError(id);
      return true;
    }

    if (id === 'tool-prompt') {
      if (val.length < 15) {
        showError(id, 'Наведіть приклад реального робочого промпту (від 15 символів)');
        return false;
      }
      clearError(id);
      return true;
    }

    return true;
  }

  function handleSubmit(e) {
    e.preventDefault();

    let isValid = true;

    // Валідація індивідуальних полів
    const fieldsToValidate = [
      'tool-name',
      'tool-url',
      'tool-tagline',
      'tool-price',
      'tool-free-details',
      'tool-desc',
      'tool-prompt'
    ];

    fieldsToValidate.forEach(id => {
      const el = document.getElementById(id);
      if (el && !validateField(el)) {
        isValid = false;
      }
    });

    // Валідація вибору типів результату (хоча б 1 чекбокс)
    const selectedTypes = [];
    document.querySelectorAll('input[name="newToolTypes"]:checked').forEach(cb => {
      selectedTypes.push(cb.value);
    });

    const typesErrorEl = document.getElementById('tool-types-error');
    if (selectedTypes.length === 0) {
      if (typesErrorEl) {
        typesErrorEl.textContent = 'Оберіть щонайменше один тип результату';
        typesErrorEl.classList.remove('hidden');
      }
      isValid = false;
    } else {
      if (typesErrorEl) typesErrorEl.classList.add('hidden');
    }

    if (!isValid) {
      window.showToast('Будь ласка, виправте помилки у формі перед надсиланням', 'error');
      return;
    }

    // Збір даних форми
    const name = document.getElementById('tool-name').value.trim();
    const url = document.getElementById('tool-url').value.trim();
    const tagline = document.getElementById('tool-tagline').value.trim();
    const task = document.getElementById('tool-task').value;
    const monthlyPrice = parseFloat(document.getElementById('tool-price').value.trim()) || 0;
    const freeTierType = document.querySelector('input[name="newToolFreeType"]:checked')?.value || 'freemium';
    const freeTierDetails = document.getElementById('tool-free-details').value.trim();
    const description = document.getElementById('tool-desc').value.trim();
    const samplePrompt = document.getElementById('tool-prompt').value.trim();

    // Генерація кольору бейджа
    const palette = ['#4F46E5', '#06B6D4', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6'];
    const randomColor = palette[Math.floor(Math.random() * palette.length)];

    const newService = {
      id: `custom-${Date.now()}`,
      name,
      tagline,
      description,
      resultTypes: selectedTypes,
      tasks: [task],
      monthlyPrice,
      priceLabel: monthlyPrice === 0 ? 'Безкоштовно' : `$${monthlyPrice}/міс`,
      hasFreeTier: freeTierType !== 'paid',
      freeTierType,
      freeTierDetails,
      rating: 4.8,
      popularity: 88,
      pros: ['Перевірено та запропоновано користувачем', 'Швидкий доступ до функціоналу', 'Адаптований зразок промпту'],
      cons: ['Новий доданий інструмент', 'Можливі зміни умов провайдера'],
      samplePrompt,
      url,
      badgeColor: randomColor,
      isCustom: true
    };

    // Збереження в localStorage
    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.customServices) || '[]');
      existing.unshift(newService);
      localStorage.setItem(STORAGE_KEYS.customServices, JSON.stringify(existing));
    } catch (err) {
      console.error('Помилка запису в localStorage:', err);
    }

    // Очищення форми
    formEl.reset();
    fieldsToValidate.forEach(clearError);

    // Оновлення каталогу в реальному часі!
    window.AIWorkshopCatalog.renderResultTypePills();
    window.AIWorkshopCatalog.render();

    window.showToast(`ШІ-сервіс «${name}» успішно додано до каталогу!`, 'success');

    // Плавний перехід до каталогу
    const catalogEl = document.getElementById('catalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  }

  return {
    init
  };
})();
