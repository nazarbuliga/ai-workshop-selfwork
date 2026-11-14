/**
 * ===================================================================
 * ШІ-МАЙСТЕРНЯ (AI WORKSHOP) — ІНТЕРАКТИВНИЙ МАЙСТЕР ПІДБОРУ ШІ
 * ===================================================================
 * 4-кроковий розумний квіз, який аналізує потреби користувача,
 * розраховує відсоток сумісності (Compatibility Score) та
 * рекомендує персоналізований ТОП-3 інструментів.
 */

window.AIWorkshopWizard = (function() {
  const esc = window.escapeHtml || (s => String(s ?? ''));

  const wizardState = {
    step: 1,
    selectedResultType: 'text',
    selectedTask: 'learning',
    budgetPreference: 'free', // 'free' | 'low' ($10-20) | 'any'
    requireFreeTier: true
  };

  // DOM-елементи
  let containerEl = null;
  let progressBarEl = null;
  let stepBadgeEl = null;

  function init() {
    containerEl = document.getElementById('wizard-container');
    progressBarEl = document.getElementById('wizard-progress-bar');
    stepBadgeEl = document.getElementById('wizard-step-badge');

    render();
  }

  function setStep(newStep) {
    wizardState.step = newStep;
    render();
  }

  // Розрахунок ТОП-3 інструментів на основі відповідей
  function calculateRecommendations() {
    const allServices = window.AIWorkshopCatalog.getAllServices();

    const scored = allServices.map(service => {
      let score = 50; // Базова оцінка

      // 1. Збіг типу результату (+30 балів)
      if (service.resultTypes.includes(wizardState.selectedResultType)) {
        score += 30;
      } else {
        score -= 25;
      }

      // 2. Збіг завдання (+25 балів)
      if (service.tasks.includes(wizardState.selectedTask)) {
        score += 25;
      }

      // 3. Бюджет та безкоштовний тариф (+20 балів)
      if (wizardState.budgetPreference === 'free') {
        if (service.freeTierType === 'free') {
          score += 25;
        } else if (service.hasFreeTier) {
          score += 15;
        } else {
          score -= 35;
        }
      } else if (wizardState.budgetPreference === 'low') {
        if (service.monthlyPrice <= 20) {
          score += 20;
        }
      } else {
        score += 15;
      }

      if (wizardState.requireFreeTier && !service.hasFreeTier) {
        score -= 30;
      }

      // 4. Рейтинг сервісу (+10 балів)
      score += Math.round((service.rating / 5.0) * 10);

      // Нормалізація оцінки від 60% до 99%
      score = Math.min(99, Math.max(55, score));

      return {
        service,
        score
      };
    });

    // Сортуємо за спаданням сумісності
    scored.sort((a, b) => b.score - a.score);

    return scored.slice(0, 3);
  }

  function render() {
    if (!containerEl) return;

    // Оновлення прогресу
    const progressPercent = (wizardState.step / 4) * 100;
    if (progressBarEl) progressBarEl.style.width = `${progressPercent}%`;
    if (stepBadgeEl) stepBadgeEl.textContent = `Крок ${wizardState.step} з 4`;

    let html = '';

    switch (wizardState.step) {
      case 1:
        html = renderStep1();
        break;
      case 2:
        html = renderStep2();
        break;
      case 3:
        html = renderStep3();
        break;
      case 4:
        html = renderStep4();
        break;
    }

    containerEl.innerHTML = html;
    if (window.lucide) window.lucide.createIcons();
    attachStepEvents();
  }

  // Крок 1: Тип результату
  function renderStep1() {
    const types = [
      { id: 'text', title: 'Текст та аналітика', desc: 'Статті, есе, резюме, наукові звіти, листи', icon: 'file-text' },
      { id: 'image', title: 'Зображення та дизайн', desc: 'Ілюстрації, концепт-арт, векторні SVG, іконки', icon: 'image' },
      { id: 'video', title: 'Відео та анімація', desc: 'Кліпи, ролики для соцмереж, диктори з аватарами', icon: 'video' },
      { id: 'presentation', title: 'Презентація та слайди', desc: 'Інтерактивні слайд-шоу, пітч-деки, звіти', icon: 'presentation' },
      { id: 'code', title: 'Програмний код', desc: 'Веброзробка, алгоритми, автодоповнення, дебаг', icon: 'code-2' }
    ];

    return `
      <div class="space-y-6">
        <div>
          <h3 class="text-xl font-bold text-slate-900 dark:text-white mb-2">Який тип результату вам потрібен?</h3>
          <p class="text-sm text-slate-600 dark:text-slate-400">Оберіть основний формат контенту, який ви плануєте створювати.</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          ${types.map(t => {
            const isSelected = wizardState.selectedResultType === t.id;
            return `
              <label class="cursor-pointer p-4 rounded-2xl border transition flex items-start gap-3.5 ${isSelected ? 'border-indigo-600 bg-indigo-50/60 dark:bg-indigo-950/40 shadow-sm' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700'}">
                <input type="radio" name="wizardResultType" value="${t.id}" class="hidden" ${isSelected ? 'checked' : ''}>
                <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'}">
                  <i data-lucide="${t.icon}" class="w-5 h-5"></i>
                </div>
                <div>
                  <div class="font-bold text-sm text-slate-900 dark:text-white">${t.title}</div>
                  <div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">${t.desc}</div>
                </div>
              </label>
            `;
          }).join('')}
        </div>

        <div class="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
          <button type="button" id="wizard-next-1" class="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition flex items-center gap-2 shadow-md hover:shadow-indigo-500/25">
            <span>Далі: Сфера завдання</span>
            <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </button>
        </div>
      </div>
    `;
  }

  // Крок 2: Сфера або завдання
  function renderStep2() {
    const tasks = [
      { id: 'learning', title: 'Навчання та дослідження', desc: 'Підготовка до пар, аналіз літератури, розбір тем', icon: 'graduation-cap' },
      { id: 'copywriting', title: 'Копірайтинг і тексти', desc: 'Написання статей, постів, рерайт, покращення стилю', icon: 'pen-tool' },
      { id: 'design', title: 'Дизайн та генерація артів', desc: 'Створення візуалів, логотипів, банерів, палітр', icon: 'palette' },
      { id: 'video', title: 'Відеомонтаж та субтитри', desc: 'Монтаж роликів, диктори, відеосупровід проєкту', icon: 'film' },
      { id: 'programming', title: 'Програмування та веб', desc: 'Написання фронтенду, бекенду, CSS та виправлення багів', icon: 'terminal' },
      { id: 'presentation', title: 'Створення презентацій', desc: 'Генерація слайдів для захисту курсової чи стартапу', icon: 'layout' },
      { id: 'analytics', title: 'Аналітика та документи', desc: 'Робота з PDF, таблицями, вилучення головних інсайтів', icon: 'bar-chart-3' }
    ];

    return `
      <div class="space-y-6">
        <div>
          <h3 class="text-xl font-bold text-slate-900 dark:text-white mb-2">Для якого саме завдання ви шукаєте інструмент?</h3>
          <p class="text-sm text-slate-600 dark:text-slate-400">Це допоможе відібрати моделі з найвищою точністю саме у вашій галузі.</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          ${tasks.map(t => {
            const isSelected = wizardState.selectedTask === t.id;
            return `
              <label class="cursor-pointer p-4 rounded-2xl border transition flex items-start gap-3.5 ${isSelected ? 'border-indigo-600 bg-indigo-50/60 dark:bg-indigo-950/40 shadow-sm' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700'}">
                <input type="radio" name="wizardTask" value="${t.id}" class="hidden" ${isSelected ? 'checked' : ''}>
                <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'}">
                  <i data-lucide="${t.icon}" class="w-5 h-5"></i>
                </div>
                <div>
                  <div class="font-bold text-sm text-slate-900 dark:text-white">${t.title}</div>
                  <div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">${t.desc}</div>
                </div>
              </label>
            `;
          }).join('')}
        </div>

        <div class="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800">
          <button type="button" id="wizard-prev-2" class="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-sm transition flex items-center gap-2">
            <i data-lucide="arrow-left" class="w-4 h-4"></i>
            <span>Назад</span>
          </button>
          <button type="button" id="wizard-next-2" class="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition flex items-center gap-2 shadow-md hover:shadow-indigo-500/25">
            <span>Далі: Бюджет</span>
            <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </button>
        </div>
      </div>
    `;
  }

  // Крок 3: Бюджет та наявність безкоштовного тарифу
  function renderStep3() {
    return `
      <div class="space-y-6">
        <div>
          <h3 class="text-xl font-bold text-slate-900 dark:text-white mb-2">Який ваш запланований бюджет?</h3>
          <p class="text-sm text-slate-600 dark:text-slate-400">Визначте фінансові рамки та важливість безкоштовного доступу.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label class="cursor-pointer p-4 rounded-2xl border transition flex flex-col justify-between ${wizardState.budgetPreference === 'free' ? 'border-indigo-600 bg-indigo-50/60 dark:bg-indigo-950/40 shadow-sm' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800'}">
            <input type="radio" name="wizardBudget" value="free" class="hidden" ${wizardState.budgetPreference === 'free' ? 'checked' : ''}>
            <div>
              <div class="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 flex items-center justify-center mb-3">
                <i data-lucide="gift" class="w-5 h-5"></i>
              </div>
              <div class="font-bold text-sm text-slate-900 dark:text-white mb-1">Тільки $0 (Free)</div>
              <div class="text-xs text-slate-500 dark:text-slate-400">Повністю безкоштовні або щоденні щедрі ліміти без прив'язки картки.</div>
            </div>
            <div class="mt-4 text-xs font-bold text-emerald-600 dark:text-emerald-400">100% Безкоштовно</div>
          </label>

          <label class="cursor-pointer p-4 rounded-2xl border transition flex flex-col justify-between ${wizardState.budgetPreference === 'low' ? 'border-indigo-600 bg-indigo-50/60 dark:bg-indigo-950/40 shadow-sm' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800'}">
            <input type="radio" name="wizardBudget" value="low" class="hidden" ${wizardState.budgetPreference === 'low' ? 'checked' : ''}>
            <div>
              <div class="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400 flex items-center justify-center mb-3">
                <i data-lucide="wallet" class="w-5 h-5"></i>
              </div>
              <div class="font-bold text-sm text-slate-900 dark:text-white mb-1">Базовий / Доступний (до $20/міс)</div>
              <div class="text-xs text-slate-500 dark:text-slate-400">Готові оплачувати базову Pro-підписку ($10–$20) або стартові доступні тарифи.</div>
            </div>
            <div class="mt-4 text-xs font-bold text-indigo-600 dark:text-indigo-400">до $20 / міс</div>
          </label>

          <label class="cursor-pointer p-4 rounded-2xl border transition flex flex-col justify-between ${wizardState.budgetPreference === 'any' ? 'border-indigo-600 bg-indigo-50/60 dark:bg-indigo-950/40 shadow-sm' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800'}">
            <input type="radio" name="wizardBudget" value="any" class="hidden" ${wizardState.budgetPreference === 'any' ? 'checked' : ''}>
            <div>
              <div class="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 dark:bg-purple-950 dark:text-purple-400 flex items-center justify-center mb-3">
                <i data-lucide="sparkles" class="w-5 h-5"></i>
              </div>
              <div class="font-bold text-sm text-slate-900 dark:text-white mb-1">Професійний (Будь-який)</div>
              <div class="text-xs text-slate-500 dark:text-slate-400">Найвища якість результату, готовність платити за топові студійні тарифи.</div>
            </div>
            <div class="mt-4 text-xs font-bold text-purple-600 dark:text-purple-400">$20 - $100+ / міс</div>
          </label>
        </div>

        <!-- Чекбокс обов'язковості Free Tier -->
        <label class="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-800 cursor-pointer">
          <input type="checkbox" id="wizard-require-free" class="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 dark:bg-slate-700" ${wizardState.requireFreeTier ? 'checked' : ''}>
          <div class="text-xs text-slate-700 dark:text-slate-300">
            <span class="font-bold">Сервіс обов'язково повинен мати безкоштовний тариф або безкоштовні щоденні спроби</span>
            <p class="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">Відфільтрує сервіси без пробного періоду або такі, що вимагають обов'язкової платної підписки.</p>
          </div>
        </label>

        <div class="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800">
          <button type="button" id="wizard-prev-3" class="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-sm transition flex items-center gap-2">
            <i data-lucide="arrow-left" class="w-4 h-4"></i>
            <span>Назад</span>
          </button>
          <button type="button" id="wizard-next-3" class="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition flex items-center gap-2 shadow-md hover:shadow-indigo-500/25">
            <span>Отримати персональний ТОП-3</span>
            <i data-lucide="sparkles" class="w-4 h-4"></i>
          </button>
        </div>
      </div>
    `;
  }

  // Крок 4: Результат (ТОП-3)
  function renderStep4() {
    const top3 = calculateRecommendations();

    const maxBudgetVal = wizardState.budgetPreference === 'free' ? 0 : (wizardState.budgetPreference === 'low' ? 20 : 100);
    const freeTierVal = wizardState.requireFreeTier ? 'freemium' : 'all';

    return `
      <div class="space-y-6">
        <div class="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div class="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-full text-xs font-bold mb-2">
              <i data-lucide="check-circle" class="w-3.5 h-3.5"></i>
              Підбір успішно завершено!
            </div>
            <h3 class="text-xl font-extrabold text-slate-900 dark:text-white">Ось ваш персональний ТОП-3 ШІ-інструментів</h3>
            <p class="text-sm text-slate-600 dark:text-slate-400 mt-1">Ми проаналізували 24 сервіси та підібрали варіанти з максимальною точністю під ваші критерії.</p>
          </div>

          <button type="button" onclick="AIWorkshopWizard.resetWizard()" class="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center gap-1.5">
            <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i> Пройти заново
          </button>
        </div>

        <!-- Сітка ТОП-3 рекомендацій -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          ${top3.map((rec, index) => {
            const { service, score } = rec;
            const isFirst = index === 0;

            return `
              <div class="relative p-5 rounded-2xl border ${isFirst ? 'border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/30 ring-2 ring-indigo-500/20' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800'} flex flex-col justify-between">
                ${isFirst ? '<span class="absolute -top-3 left-4 px-2.5 py-0.5 bg-indigo-600 text-white text-[10px] font-extrabold rounded-full uppercase tracking-wider shadow">Найкращий збіг #1</span>' : ''}

                <div>
                  <div class="flex items-center justify-between gap-2 mb-3">
                    <div class="flex items-center gap-2.5">
                      ${window.AIWorkshopData && window.AIWorkshopData.renderServiceBadge ? window.AIWorkshopData.renderServiceBadge(service, 'w-9 h-9 rounded-xl shrink-0') : `<div class="w-9 h-9 rounded-xl flex items-center justify-center text-white text-base font-bold shadow-sm shrink-0" style="background-color: ${service.badgeColor || '#4F46E5'}">${service.name.charAt(0)}</div>`}
                      <div>
                        <h4 class="font-bold text-slate-900 dark:text-white text-sm">${esc(service.name)}</h4>
                        <div class="text-[11px] font-semibold text-slate-500">${esc(service.priceLabel)}</div>
                      </div>
                    </div>

                    <!-- Відсоток сумісності -->
                    <div class="px-2.5 py-1 rounded-xl text-xs font-extrabold ${score >= 90 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'}">
                      ${score}% збіг
                    </div>
                  </div>

                  <p class="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 mb-3 leading-relaxed">
                    ${esc(service.description)}
                  </p>

                  <div class="text-[11px] p-2 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 mb-3">
                    <span class="font-semibold text-indigo-600 dark:text-indigo-400">Чому підходить:</span>
                    ${esc(service.pros[0])}
                  </div>
                </div>

                <div class="pt-3 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between gap-2">
                  <button type="button" onclick="AIWorkshopModal.open('${service.id}')" class="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
                    Детальніше <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
                  </button>

                  <a href="${service.url}" target="_blank" rel="noopener noreferrer" class="p-1.5 text-slate-400 hover:text-indigo-600 transition" title="Офіційний сайт">
                    <i data-lucide="external-link" class="w-4 h-4"></i>
                  </a>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Кнопка застосувати до каталогу -->
        <div class="p-4 rounded-2xl bg-indigo-600 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg shadow-indigo-600/20">
          <div>
            <h4 class="font-bold text-sm">Бажаєте переглянути всі схожі інструменти в каталозі?</h4>
            <p class="text-xs text-indigo-100 mt-0.5">Ми автоматично встановимо ці фільтри в головній панелі каталогу.</p>
          </div>
          <button type="button" id="wizard-apply-to-catalog" class="px-5 py-2.5 bg-white text-indigo-700 hover:bg-indigo-50 font-bold rounded-xl text-xs transition shrink-0 shadow-sm">
            Застосувати параметри до каталогу
          </button>
        </div>
      </div>
    `;
  }

  function attachStepEvents() {
    // Крок 1
    const next1 = document.getElementById('wizard-next-1');
    if (next1) {
      next1.addEventListener('click', () => {
        const checked = document.querySelector('input[name="wizardResultType"]:checked');
        if (checked) wizardState.selectedResultType = checked.value;
        setStep(2);
      });
      // Оновлення радіо
      document.querySelectorAll('input[name="wizardResultType"]').forEach(r => {
        r.parentElement.addEventListener('click', () => {
          wizardState.selectedResultType = r.value;
          render();
        });
      });
    }

    // Крок 2
    const prev2 = document.getElementById('wizard-prev-2');
    const next2 = document.getElementById('wizard-next-2');
    if (prev2) prev2.addEventListener('click', () => setStep(1));
    if (next2) {
      next2.addEventListener('click', () => {
        const checked = document.querySelector('input[name="wizardTask"]:checked');
        if (checked) wizardState.selectedTask = checked.value;
        setStep(3);
      });
      document.querySelectorAll('input[name="wizardTask"]').forEach(r => {
        r.parentElement.addEventListener('click', () => {
          wizardState.selectedTask = r.value;
          render();
        });
      });
    }

    // Крок 3
    const prev3 = document.getElementById('wizard-prev-3');
    const next3 = document.getElementById('wizard-next-3');
    const reqFreeCheckbox = document.getElementById('wizard-require-free');

    if (prev3) prev3.addEventListener('click', () => setStep(2));
    if (reqFreeCheckbox) {
      reqFreeCheckbox.addEventListener('change', (e) => {
        wizardState.requireFreeTier = e.target.checked;
      });
    }

    if (next3) {
      next3.addEventListener('click', () => {
        const checked = document.querySelector('input[name="wizardBudget"]:checked');
        if (checked) wizardState.budgetPreference = checked.value;
        if (reqFreeCheckbox) wizardState.requireFreeTier = reqFreeCheckbox.checked;
        setStep(4);
      });
      document.querySelectorAll('input[name="wizardBudget"]').forEach(r => {
        r.parentElement.addEventListener('click', () => {
          wizardState.budgetPreference = r.value;
          render();
        });
      });
    }

    // Крок 4: застосувати до каталогу
    const applyBtn = document.getElementById('wizard-apply-to-catalog');
    if (applyBtn) {
      applyBtn.addEventListener('click', () => {
        const maxBudgetVal = wizardState.budgetPreference === 'low' ? 20 : (wizardState.budgetPreference === 'free' ? 0 : 100);
        const freeTierVal = (wizardState.budgetPreference === 'free' || wizardState.requireFreeTier) ? 'freemium' : 'all';

        // Якщо каталог на цій самій сторінці
        const catalogContainer = document.getElementById('catalog-cards-container');
        if (catalogContainer && window.AIWorkshopCatalog) {
          window.AIWorkshopCatalog.applyWizardFilters({
            resultType: wizardState.selectedResultType,
            task: wizardState.selectedTask,
            maxBudget: maxBudgetVal,
            freeTierType: freeTierVal
          });
          window.showToast('Фільтри каталогу успішно налаштовано під ваш запит!', 'success');
        } else {
          // Якщо каталог на окремій сторінці (catalog.html)
          const budgetParam = wizardState.budgetPreference === 'free' ? 'free' : (wizardState.budgetPreference === 'low' ? '20' : '100');
          window.location.href = `catalog.html?type=${wizardState.selectedResultType}&task=${wizardState.selectedTask}&budget=${budgetParam}`;
        }
      });
    }
  }

  function resetWizard() {
    wizardState.step = 1;
    wizardState.selectedResultType = 'text';
    wizardState.selectedTask = 'learning';
    wizardState.budgetPreference = 'free';
    wizardState.requireFreeTier = true;
    render();
  }

  return {
    init,
    resetWizard,
    setStep
  };
})();
