/**
 * ===================================================================
 * ШІ-МАЙСТЕРНЯ (AI WORKSHOP) — ВАЛІДАЦІЯ ТА ДОДАВАННЯ НОВОГО ШІ
 * ===================================================================
 * Клієнтська валідація полів форми додавання ШІ-сервісу за допомогою
 * регулярних виразів (RegExp), захист від граничних значень (Edge Cases),
 * збереження в localStorage та синхронізація з живим прев'ю.
 */

window.AIWorkshopForm = (function() {
  const { STORAGE_KEYS } = window.AIWorkshopData;

  // Підтримка сучасних TLD (.technology, .software, .academy, .ua тощо)
  const URL_REGEX = /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{2,24}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/;

  let formEl = null;

  function init() {
    formEl = document.getElementById('suggest-tool-form');
    if (!formEl) return;

    formEl.addEventListener('submit', handleSubmit);

    formEl.querySelectorAll('input, select, textarea').forEach(input => {
      if (input.type === 'checkbox' || input.type === 'radio') return;
      input.addEventListener('blur', () => validateField(input));
      input.addEventListener('input', () => {
        if (input.getAttribute('aria-invalid') === 'true' || input.classList.contains('border-emerald-500')) {
          validateField(input);
        }
      });
    });
  }

  function showError(fieldId, errorMsg) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(`${fieldId}-error`);

    if (field) {
      field.setAttribute('aria-invalid', 'true');
      field.classList.remove('border-slate-200', 'dark:border-slate-700', 'border-emerald-500');
      field.classList.add('border-rose-500', 'ring-1', 'ring-rose-500');
    }
    if (errorEl) {
      errorEl.textContent = errorMsg;
      errorEl.classList.remove('hidden');
    }
  }

  function showSuccess(fieldId) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(`${fieldId}-error`);

    if (field) {
      field.setAttribute('aria-invalid', 'false');
      field.classList.remove('border-rose-500', 'ring-1', 'ring-rose-500', 'border-slate-200', 'dark:border-slate-700');
      field.classList.add('border-emerald-500');
    }
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
    }
  }

  function resetFieldState(fieldId) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(`${fieldId}-error`);

    if (field) {
      field.removeAttribute('aria-invalid');
      field.classList.remove('border-rose-500', 'ring-1', 'ring-rose-500', 'border-emerald-500');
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
      if (val.length > 60) {
        showError(id, 'Назва не повинна перевищувати 60 символів');
        return false;
      }
      showSuccess(id);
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
      showSuccess(id);
      return true;
    }

    if (id === 'tool-tagline') {
      if (val.length < 5) {
        showError(id, 'Слоган має містити щонайменше 5 символів');
        return false;
      }
      if (val.length > 120) {
        showError(id, 'Слоган не повинен перевищувати 120 символів');
        return false;
      }
      showSuccess(id);
      return true;
    }

    if (id === 'tool-price') {
      const num = Number(val);
      if (val === '' || !Number.isFinite(num) || num < 0 || num > 1000) {
        showError(id, 'Вкажіть коректну щомісячну вартість (від $0 до $1000)');
        return false;
      }
      showSuccess(id);
      return true;
    }

    if (id === 'tool-free-details') {
      if (val.length < 5) {
        showError(id, 'Опишіть умови тарифу (від 5 символів)');
        return false;
      }
      showSuccess(id);
      return true;
    }

    if (id === 'tool-desc') {
      if (val.length < 20) {
        showError(id, 'Опис має бути інформативним (від 20 символів)');
        return false;
      }
      showSuccess(id);
      return true;
    }

    if (id === 'tool-prompt') {
      if (val.length < 15) {
        showError(id, 'Наведіть приклад реального робочого промпту (від 15 символів)');
        return false;
      }
      showSuccess(id);
      return true;
    }

    return true;
  }

  function handleSubmit(e) {
    e.preventDefault();

    let isValid = true;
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
    } else if (typesErrorEl) {
      typesErrorEl.textContent = '';
      typesErrorEl.classList.add('hidden');
    }

    if (!isValid) {
      window.showToast('Будь ласка, виправте помилки у формі перед надсиланням', 'error');
      const firstInvalid = formEl.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const name = document.getElementById('tool-name').value.trim();
    const url = document.getElementById('tool-url').value.trim();
    const tagline = document.getElementById('tool-tagline').value.trim();
    const task = document.getElementById('tool-task').value;
    const parsedPrice = Number(document.getElementById('tool-price').value.trim());
    const monthlyPrice = Number.isFinite(parsedPrice) ? Math.max(0, Math.min(1000, Math.round(parsedPrice))) : 0;
    const freeTierType = document.querySelector('input[name="newToolFreeType"]:checked')?.value || 'freemium';
    const freeTierDetails = document.getElementById('tool-free-details').value.trim();
    const description = document.getElementById('tool-desc').value.trim();
    const samplePrompt = document.getElementById('tool-prompt').value.trim();

    const palette = ['#4F46E5', '#06B6D4', '#10B981', '#D97706', '#E11D48', '#7C3AED'];
    const randomColor = palette[Math.floor(Math.random() * palette.length)];

    const priceLabel = monthlyPrice === 0
      ? (freeTierType === 'free' ? 'Повністю безкоштовно' : '$0 (Freemium)')
      : `$${monthlyPrice}/міс`;

    const newService = {
      id: `custom-${Date.now()}`,
      name,
      tagline,
      description,
      resultTypes: selectedTypes,
      tasks: [task],
      monthlyPrice,
      priceLabel,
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

    try {
      const existing = window.AIWorkshopData.getStoredCustomServices();
      existing.unshift(newService);
      localStorage.setItem(STORAGE_KEYS.customServices, JSON.stringify(existing));
    } catch (err) {
      console.error('Помилка запису в localStorage:', err);
    }

    formEl.reset();
    fieldsToValidate.forEach(resetFieldState);

    if (window.AIWorkshopCatalog) {
      window.AIWorkshopCatalog.renderResultTypePills();
      window.AIWorkshopCatalog.render();
    }

    document.dispatchEvent(new CustomEvent('aiworkshop:custom-added', { detail: newService }));
    window.showToast(`ШІ-сервіс «${name}» успішно додано до каталогу!`, 'success');
  }

  return {
    init
  };
})();
