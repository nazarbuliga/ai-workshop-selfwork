/**
 * ===================================================================
 * ШІ-МАЙСТЕРНЯ (AI WORKSHOP) — ФОРМА ЗВОРОТНОГО ЗВ'ЯЗКУ (ЛР №9)
 * ===================================================================
 * Реалізує семантичну форму зворотного зв'язку з клієнтською валідацією
 * за допомогою регулярних виразів (RegExp), обробкою Edge Cases для
 * українського формату телефону +380XXXXXXXXX, 4 станами UI (Normal,
 * Focus, Error, Success), доступністю (aria-invalid, aria-describedby)
 * та доступним модальним вікном підтвердження.
 */

window.AIWorkshopFeedback = (function() {
  const REGEX_EMAIL = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,24}$/;
  const REGEX_PHONE = /^\+380\d{9}$/;

  let formEl = null;
  let modalEl = null;
  let lastFocusedEl = null;
  const touched = new Set();

  function init() {
    formEl = document.getElementById('feedbackForm');
    modalEl = document.getElementById('feedbackSuccessModal');
    if (!formEl) return;

    const fields = ['fb-name', 'fb-email', 'fb-phone', 'fb-message', 'fb-agreement'];
    fields.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;

      el.addEventListener('blur', () => {
        touched.add(id);
        if (id === 'fb-phone') {
          normalizeUkrainianPhone(el);
        }
        validateById(id);
      });

      el.addEventListener('input', () => {
        if (touched.has(id) || el.getAttribute('aria-invalid') === 'true') {
          validateById(id);
        }
      });

      if (el.type === 'checkbox') {
        el.addEventListener('change', () => {
          touched.add(id);
          validateById(id);
        });
      }
    });

    formEl.addEventListener('submit', handleSubmit);

    // Керування модальним вікном успіху
    const closeBtn = document.getElementById('closeFeedbackModalBtn');
    if (closeBtn) {
      closeBtn.addEventListener('click', closeSuccessModal);
    }
    if (modalEl) {
      modalEl.addEventListener('click', (e) => {
        if (e.target === modalEl) closeSuccessModal();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalEl && !modalEl.classList.contains('hidden')) {
        closeSuccessModal();
      }
    });
  }

  /**
   * Дружня нормалізація українського телефону (Edge Cases):
   * - очищає пробіли, дужки та дефіси при вставці номера;
   * - автоматично перетворює 0XXXXXXXXX або 380XXXXXXXXX -> +380XXXXXXXXX,
   *   якщо введені тільки цифри потрібної довжини.
   */
  function normalizeUkrainianPhone(input) {
    let raw = input.value.trim();
    if (!raw) return;

    // Видаляємо лише типові розділювачі (пробіли, дужки, дефіси), але не літери (щоб не ховати помилку!)
    let cleaned = raw.replace(/[\s\-()]/g, '');

    if (/^0\d{9}$/.test(cleaned)) {
      cleaned = '+38' + cleaned;
      input.value = cleaned;
    } else if (/^380\d{9}$/.test(cleaned)) {
      cleaned = '+' + cleaned;
      input.value = cleaned;
    } else if (cleaned !== raw && /^\+?[\d]+$/.test(cleaned)) {
      input.value = cleaned;
    }
  }

  function setErrorState(inputEl, errorEl, message) {
    if (!inputEl || !errorEl) return;
    inputEl.setAttribute('aria-invalid', 'true');
    if (inputEl.type !== 'checkbox') {
      inputEl.classList.remove('border-slate-200', 'dark:border-slate-700', 'border-emerald-500', 'focus:ring-indigo-500');
      inputEl.classList.add('border-rose-500', 'ring-1', 'ring-rose-500');
    }
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
  }

  function setSuccessState(inputEl, errorEl) {
    if (!inputEl || !errorEl) return;
    inputEl.setAttribute('aria-invalid', 'false');
    if (inputEl.type !== 'checkbox') {
      inputEl.classList.remove('border-rose-500', 'ring-1', 'ring-rose-500', 'border-slate-200', 'dark:border-slate-700');
      inputEl.classList.add('border-emerald-500');
    }
    errorEl.textContent = '';
    errorEl.classList.add('hidden');
  }

  function resetVisualStates() {
    touched.clear();
    ['fb-name', 'fb-email', 'fb-phone', 'fb-message', 'fb-agreement'].forEach(id => {
      const el = document.getElementById(id);
      const err = document.getElementById(`${id}-error`);
      if (el) {
        el.removeAttribute('aria-invalid');
        if (el.type !== 'checkbox') {
          el.classList.remove('border-rose-500', 'ring-1', 'ring-rose-500', 'border-emerald-500');
          el.classList.add('border-slate-200', 'dark:border-slate-700');
        }
      }
      if (err) {
        err.textContent = '';
        err.classList.add('hidden');
      }
    });
  }

  function validateName() {
    const input = document.getElementById('fb-name');
    const error = document.getElementById('fb-name-error');
    const val = input ? input.value.trim() : '';
    if (val.length < 2) {
      setErrorState(input, error, "Ім'я повинно містити щонайменше 2 символи.");
      return false;
    }
    if (val.length > 80) {
      setErrorState(input, error, "Ім'я не може перевищувати 80 символів.");
      return false;
    }
    setSuccessState(input, error);
    return true;
  }

  function validateEmail() {
    const input = document.getElementById('fb-email');
    const error = document.getElementById('fb-email-error');
    const val = input ? input.value.trim() : '';
    if (!REGEX_EMAIL.test(val)) {
      setErrorState(input, error, 'Введіть коректну електронну адресу (наприклад, student@lpnu.ua).');
      return false;
    }
    setSuccessState(input, error);
    return true;
  }

  function validatePhone() {
    const input = document.getElementById('fb-phone');
    const error = document.getElementById('fb-phone-error');
    const val = input ? input.value.trim() : '';
    if (!REGEX_PHONE.test(val)) {
      setErrorState(input, error, 'Введіть номер в українському форматі: +380XXXXXXXXX (9 цифр після +380).');
      return false;
    }
    setSuccessState(input, error);
    return true;
  }

  function validateMessage() {
    const input = document.getElementById('fb-message');
    const error = document.getElementById('fb-message-error');
    const val = input ? input.value.trim() : '';
    if (val.length < 10) {
      setErrorState(input, error, 'Повідомлення має містити щонайменше 10 символів.');
      return false;
    }
    if (val.length > 1000) {
      setErrorState(input, error, 'Повідомлення не повинно перевищувати 1000 символів.');
      return false;
    }
    setSuccessState(input, error);
    return true;
  }

  function validateAgreement() {
    const input = document.getElementById('fb-agreement');
    const error = document.getElementById('fb-agreement-error');
    if (!input || !input.checked) {
      setErrorState(input, error, 'Потрібно підтвердити згоду на обробку введених даних.');
      return false;
    }
    setSuccessState(input, error);
    return true;
  }

  function validateById(id) {
    switch (id) {
      case 'fb-name': return validateName();
      case 'fb-email': return validateEmail();
      case 'fb-phone': return validatePhone();
      case 'fb-message': return validateMessage();
      case 'fb-agreement': return validateAgreement();
      default: return true;
    }
  }

  function handleSubmit(e) {
    e.preventDefault();

    const phoneInput = document.getElementById('fb-phone');
    if (phoneInput) normalizeUkrainianPhone(phoneInput);

    const vName = validateName();
    const vEmail = validateEmail();
    const vPhone = validatePhone();
    const vMessage = validateMessage();
    const vAgreement = validateAgreement();

    if (!vName || !vEmail || !vPhone || !vMessage || !vAgreement) {
      if (window.showToast) {
        window.showToast('Перевірте виділені поля форми зворотного зв’язку', 'error');
      }
      const firstInvalid = formEl.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const senderName = document.getElementById('fb-name').value.trim();
    const summaryEl = document.getElementById('feedbackSuccessSummary');
    if (summaryEl) {
      summaryEl.textContent = `Дякуємо, ${senderName}! Форма успішно пройшла клієнтську валідацію (демонстрація локального опрацювання без надсилання на сервер).`;
    }

    formEl.reset();
    resetVisualStates();
    openSuccessModal();

    if (window.AIWorkshopAnalytics) {
      window.AIWorkshopAnalytics.trackEvent('feedback_validated');
    }
  }

  function openSuccessModal() {
    if (!modalEl) return;
    lastFocusedEl = document.activeElement;
    modalEl.classList.remove('hidden');
    modalEl.classList.add('flex');
    const closeBtn = document.getElementById('closeFeedbackModalBtn');
    if (closeBtn) closeBtn.focus();
  }

  function closeSuccessModal() {
    if (!modalEl) return;
    modalEl.classList.add('hidden');
    modalEl.classList.remove('flex');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  return {
    init,
    validateName,
    validateEmail,
    validatePhone,
    validateMessage,
    validateAgreement
  };
})();
