/**
 * ===================================================================
 * ШІ-МАЙСТЕРНЯ (AI WORKSHOP) — ІНТЕРАКТИВНИЙ МАЙСТЕР ПІДБОРУ ШІ
 * ===================================================================
 * 4-кроковий доступний квіз із клавіатурною навігацією, який розраховує
 * диференційований відсоток сумісності (60%–99%) та рекомендує ТОП-3.
 */

window.AIWorkshopWizard = (function() {
  const { escapeHtml, sanitizeUrl, getAllAvailableServices, renderServiceBadge } = window.AIWorkshopData;

  const wizardState = {
    step: 1,
    selectedResultType: 'text',
    selectedTask: 'learning',
    budgetPreference: 'free',
    requireFreeTier: true
  };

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

  function calculateRecommendations() {
    const allServices = getAllAvailableServices();

    const scored = allServices.map(service => {
      let score = 45;

      // 1. Збіг типу результату (+30 балів, бонус за точну спеціалізацію)
      if ((service.resultTypes || []).includes(wizardState.selectedResultType)) {
        score += 28;
        if (service.resultTypes.length === 1) score += 2;
      } else {
        score -= 25;
      }

      // 2. Збіг завдання (+22 бали)
      if ((service.tasks || []).includes(wizardState.selectedTask)) {
        score += 20;
        if (service.tasks[0] === wizardState.selectedTask) score += 2;
      }

      // 3. Бюджет та безкоштовний тариф (+18 балів)
      if (wizardState.budgetPreference === 'free') {
        if (service.freeTierType === 'free') {
          score += 20;
        } else if (service.hasFreeTier) {
          score += 12;
        } else {
          score -= 35;
        }
      } else if (wizardState.budgetPreference === 'low') {
        if (service.monthlyPrice === 0) score += 18;
        else if (service.monthlyPrice <= 15) score += 16;
        else if (service.monthlyPrice <= 20) score += 13;
        else score -= 12;
      } else {
        score += 12;
      }

      if (wizardState.requireFreeTier && !service.hasFreeTier) {
        score -= 30;
      }

      // 4. Диференціація за рейтингом та популярністю (без штучного зрівняння)
      const ratingPoints = ((Number(service.rating) || 4.5) - 4.0) * 6;
      const popPoints = ((Number(service.popularity) || 85) - 80) * 0.25;
      const rawScore = score + ratingPoints + popPoints;

      const normalized = Math.min(99, Math.max(60, Math.round(rawScore)));

      return {
        service,
        rawScore,
        score: normalized
      };
    });

    scored.sort((a, b) => b.rawScore - a.rawScore);

    // Розв'язуємо можливі однакові відсотки в ТОП-3, зберігаючи реалістичний порядок
    const top3 = scored.slice(0, 3);
    for (let i = 1; i < top3.length; i++) {
      if (top3[i].score >= top3[i - 1].score && top3[i - 1].score > 60) {
        top3[i].score = Math.max(60, top3[i - 1].score - 1);
      }
    }

    return { top3, totalAnalyzed: allServices.length };
  }

  function render() {
    if (!containerEl) return;

    const progressPercent = (wizardState.step / 4) * 100;
    if (progressBarEl) progressBarEl.style.width = `${progressPercent}%`;
    if (stepBadgeEl) stepBadgeEl.textContent = `Крок ${wizardState.step} з 4`;

    let html = '';
    switch (wizardState.step) {
      case 1: html = renderStep1(); break;
      case 2: html = renderStep2(); break;
      case 3: html = renderStep3(); break;
      case 4: html = renderStep4(); break;
    }

    containerEl.innerHTML = html;
    if (window.lucide) window.lucide.createIcons({ nodes: [containerEl] });
    attachStepEvents();
  }

  function renderStep1() {
    const types = [
      { id: 'text', title: 'Текст та аналітика', desc: 'Статті, есе, резюме, наукові звіти, листи', icon: 'file-text' },
      { id: 'image', title: 'Зображення та дизайн', desc: 'Ілюстрації, концепт-арт, векторні SVG, іконки', icon: 'image' },
      { id: 'video', title: 'Відео та анімація', desc: 'Кліпи, ролики для соцмереж, диктори з аватарами', icon: 'video' },
      { id: 'presentation', title: 'Презентація та слайди', desc: 'Інтерактивні слайд-шоу, пітч-деки, звіти', icon: 'presentation' },
      { id: 'code', title: 'Програмний код', desc: 'Веброзробка, алгоритми, автодоповнення, дебаг', icon: 'code-2' }
    ];

    return `
      <fieldset class="space-y-6">
        <legend class="sr-only">Вибір бажаного типу результату</legend>
        <div>
          <h3 class="text-xl font-bold text-slate-900 dark:text-white mb-2">Який тип результату вам потрібен?</h3>
          <p class="text-sm text-slate-600 dark:text-slate-400">Оберіть основний формат контенту, який ви плануєте створювати.</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          ${types.map(t => {
            const isSelected = wizardState.selectedResultType === t.id;
            return `
              <label class="cursor-pointer p-4 rounded-2xl border transition flex items-start gap-3.5 focus-within:ring-2 focus-within:ring-indigo-500 ${isSelected ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 shadow-sm' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700'}">
                <input type="radio" name="wizardResultType" value="${t.id}" class="sr-only" ${isSelected ? 'checked' : ''}>
                <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'}">
                  <i data-lucide="${t.icon}" class="w-5 h-5"></i>
                </div>
                <div>
                  <div class="font-bold text-sm text-slate-900 dark:text-white">${t.title}</div>
                  <div class="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">${t.desc}</div>
                </div>
              </label>
            `;
          }).join('')}
        </div>

        <div class="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
          <button type="button" id="wizard-next-1" class="px-6 py-3 min-h-[44px] bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition flex items-center gap-2 shadow-md hover:shadow-indigo-500/25">
            <span>Далі: Сфера завдання</span>
            <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </button>
        </div>
      </fieldset>
    `;
  }

  function renderStep2() {
    const tasks = [
      { id: 'learning', title: 'Навчання та дослідження', desc: 'Підготовка до пар, аналіз літератури, розбір тем', icon: 'graduation-cap' },
      { id: 'copywriting', title: 'Копірайтинг і тексти', desc: 'Написання статей, постів, рерайт, покращення стилю', icon: 'pen-tool' },
      { id: 'design', title: 'Дизайн та генерація артів', desc: 'Створення візуалів, логотипів, банерів, палітр', icon: 'palette' },
      { id: 'video', title: 'Створення та монтаж відео', desc: 'Монтаж роликів, диктори, відеосупровід проєкту', icon: 'film' },
      { id: 'programming', title: 'Програмування та розробка', desc: 'Написання фронтенду, бекенду, CSS та виправлення багів', icon: 'terminal' },
      { id: 'presentation', title: 'Створення презентацій', desc: 'Генерація слайдів для захисту курсової чи стартапу', icon: 'layout' },
      { id: 'analytics', title: 'Аналітика та документи', desc: 'Робота з PDF, таблицями, вилучення головних інсайтів', icon: 'bar-chart-3' }
    ];

    return `
      <fieldset class="space-y-6">
        <legend class="sr-only">Вибір сфери завдання</legend>
        <div>
          <h3 class="text-xl font-bold text-slate-900 dark:text-white mb-2">Для якого саме завдання ви шукаєте інструмент?</h3>
          <p class="text-sm text-slate-600 dark:text-slate-400">Це допоможе відібрати моделі з найвищою точністю саме у вашій галузі.</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          ${tasks.map(t => {
            const isSelected = wizardState.selectedTask === t.id;
            return `
              <label class="cursor-pointer p-4 rounded-2xl border transition flex items-start gap-3.5 focus-within:ring-2 focus-within:ring-indigo-500 ${isSelected ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 shadow-sm' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700'}">
                <input type="radio" name="wizardTask" value="${t.id}" class="sr-only" ${isSelected ? 'checked' : ''}>
                <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'}">
                  <i data-lucide="${t.icon}" class="w-5 h-5"></i>
                </div>
                <div>
                  <div class="font-bold text-sm text-slate-900 dark:text-white">${t.title}</div>
                  <div class="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">${t.desc}</div>
                </div>
              </label>
            `;
          }).join('')}
        </div>

        <div class="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800">
          <button type="button" id="wizard-prev-2" class="px-5 py-3 min-h-[44px] bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-sm transition flex items-center gap-2">
            <i data-lucide="arrow-left" class="w-4 h-4"></i>
            <span>Назад</span>
          </button>
          <button type="button" id="wizard-next-2" class="px-6 py-3 min-h-[44px] bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition flex items-center gap-2 shadow-md hover:shadow-indigo-500/25">
            <span>Далі: Бюджет</span>
            <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </button>
        </div>
      </fieldset>
    `;
  }

  function renderStep3() {
    return `
      <fieldset class="space-y-6">
        <legend class="sr-only">Вибір бюджету та умов безкоштовного тарифу</legend>
        <div>
          <h3 class="text-xl font-bold text-slate-900 dark:text-white mb-2">Який ваш запланований бюджет?</h3>
          <p class="text-sm text-slate-600 dark:text-slate-400">Визначте фінансові рамки та важливість безкоштовного доступу.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label class="cursor-pointer p-4 rounded-2xl border transition flex flex-col justify-between focus-within:ring-2 focus-within:ring-indigo-500 ${wizardState.budgetPreference === 'free' ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 shadow-sm' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800'}">
            <input type="radio" name="wizardBudget" value="free" class="sr-only" ${wizardState.budgetPreference === 'free' ? 'checked' : ''}>
            <div>
              <div class="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 flex items-center justify-center mb-3">
                <i data-lucide="gift" class="w-5 h-5"></i>
              </div>
              <div class="font-bold text-sm text-slate-900 dark:text-white mb-1">Тільки $0 (Free)</div>
              <div class="text-xs text-slate-600 dark:text-slate-400">Повністю безкоштовні або щоденні щедрі ліміти без прив'язки картки.</div>
            </div>
            <div class="mt-4 text-xs font-bold text-emerald-700 dark:text-emerald-400">100% Безкоштовно</div>
          </label>

          <label class="cursor-pointer p-4 rounded-2xl border transition flex flex-col justify-between focus-within:ring-2 focus-within:ring-indigo-500 ${wizardState.budgetPreference === 'low' ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 shadow-sm' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800'}">
            <input type="radio" name="wizardBudget" value="low" class="sr-only" ${wizardState.budgetPreference === 'low' ? 'checked' : ''}>
            <div>
              <div class="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400 flex items-center justify-center mb-3">
                <i data-lucide="wallet" class="w-5 h-5"></i>
              </div>
              <div class="font-bold text-sm text-slate-900 dark:text-white mb-1">Базовий / Доступний (до $20/міс)</div>
              <div class="text-xs text-slate-600 dark:text-slate-400">Готові оплачувати базову Pro-підписку ($10–$20) або стартові тарифи.</div>
            </div>
            <div class="mt-4 text-xs font-bold text-indigo-700 dark:text-indigo-400">до $20 / міс</div>
          </label>

          <label class="cursor-pointer p-4 rounded-2xl border transition flex flex-col justify-between focus-within:ring-2 focus-within:ring-indigo-500 ${wizardState.budgetPreference === 'any' ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 shadow-sm' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800'}">
            <input type="radio" name="wizardBudget" value="any" class="sr-only" ${wizardState.budgetPreference === 'any' ? 'checked' : ''}>
            <div>
              <div class="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-400 flex items-center justify-center mb-3">
                <i data-lucide="sparkles" class="w-5 h-5"></i>
              </div>
              <div class="font-bold text-sm text-slate-900 dark:text-white mb-1">Професійний (Будь-який)</div>
              <div class="text-xs text-slate-600 dark:text-slate-400">Найвища якість результату, готовність платити за топові студійні тарифи.</div>
            </div>
            <div class="mt-4 text-xs font-bold text-purple-700 dark:text-purple-400">$20 - $100+ / міс</div>
          </label>
        </div>

        <label class="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-800 cursor-pointer">
          <input type="checkbox" id="wizard-require-free" class="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 dark:bg-slate-700 shrink-0" ${wizardState.requireFreeTier ? 'checked' : ''}>
          <div class="text-xs text-slate-700 dark:text-slate-300">
            <span class="font-bold">Сервіс обов'язково повинен мати безкоштовний тариф або безкоштовні щоденні спроби</span>
            <p class="text-slate-600 dark:text-slate-400 text-[11px] mt-0.5">Відфільтрує сервіси без пробного періоду або такі, що вимагають обов'язкової платної підписки.</p>
          </div>
        </label>

        <div class="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800 gap-3">
          <button type="button" id="wizard-prev-3" class="px-5 py-3 min-h-[44px] bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-sm transition flex items-center gap-2">
            <i data-lucide="arrow-left" class="w-4 h-4"></i>
            <span>Назад</span>
          </button>
          <button type="button" id="wizard-next-3" class="px-6 py-3 min-h-[44px] bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition flex items-center gap-2 shadow-md hover:shadow-indigo-500/25">
            <span>Отримати персональний ТОП-3</span>
            <i data-lucide="sparkles" class="w-4 h-4"></i>
          </button>
        </div>
      </fieldset>
    `;
  }

  function renderStep4() {
    const { top3, totalAnalyzed } = calculateRecommendations();

    if (window.AIWorkshopAnalytics) {
      window.AIWorkshopAnalytics.trackEvent('wizard_complete', { type: wizardState.selectedResultType });
    }

    return `
      <div class="space-y-6">
        <div class="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div class="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 rounded-full text-xs font-bold mb-2">
              <i data-lucide="check-circle" class="w-3.5 h-3.5"></i>
              Підбір успішно завершено!
            </div>
            <h3 class="text-xl font-extrabold text-slate-900 dark:text-white">Ось ваш персональний ТОП-3 ШІ-інструментів</h3>
            <p class="text-sm text-slate-600 dark:text-slate-400 mt-1">Ми проаналізували ${totalAnalyzed} сервісів та підібрали варіанти з максимальною точністю під ваші критерії.</p>
          </div>

          <button type="button" onclick="AIWorkshopWizard.resetWizard()" class="px-4 py-2.5 min-h-[44px] border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center gap-1.5">
            <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i> Пройти заново
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          ${top3.map((rec, index) => {
            const { service, score } = rec;
            const isFirst = index === 0;
            const safeId = escapeHtml(service.id);
            const safeUrl = sanitizeUrl(service.url);

            return `
              <div class="relative p-5 rounded-2xl border ${isFirst ? 'border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/30 ring-2 ring-indigo-500/20' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800'} flex flex-col justify-between">
                ${isFirst ? '<span class="absolute -top-3 left-4 px-2.5 py-0.5 bg-indigo-600 text-white text-[10px] font-extrabold rounded-full uppercase tracking-wider shadow">Найкращий збіг #1</span>' : ''}

                <div>
                  <div class="flex items-start justify-between gap-2 mb-3">
                    <div class="flex items-center gap-2.5 min-w-0">
                      ${renderServiceBadge(service, 'w-9 h-9 rounded-xl shrink-0')}
                      <div class="min-w-0">
                        <h4 class="font-bold text-slate-900 dark:text-white text-sm leading-snug">${escapeHtml(service.name)}</h4>
                        <div class="text-[11px] font-semibold text-slate-600 dark:text-slate-400">${escapeHtml(service.priceLabel)}</div>
                      </div>
                    </div>

                    <div class="px-2.5 py-1 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 ${score >= 90 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'}">
                      ${score}% збіг
                    </div>
                  </div>

                  <p class="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 mb-3 leading-relaxed">
                    ${escapeHtml(service.description)}
                  </p>

                  <div class="text-[11px] p-2.5 rounded-lg bg-white/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 mb-3">
                    <span class="font-semibold text-indigo-700 dark:text-indigo-400">Чому підходить:</span>
                    ${escapeHtml((service.pros && service.pros[0]) || service.tagline)}
                  </div>
                </div>

                <div class="pt-3 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between gap-2">
                  <button type="button" onclick="AIWorkshopModal.open('${safeId}')" class="text-xs font-bold text-indigo-700 dark:text-indigo-400 hover:underline flex items-center gap-1 py-1">
                    Детальніше <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
                  </button>

                  <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="p-2 text-slate-500 dark:text-slate-400 hover:text-indigo-600 transition" title="Офіційний сайт ${escapeHtml(service.name)}" aria-label="Офіційний сайт ${escapeHtml(service.name)}">
                    <i data-lucide="external-link" class="w-4 h-4"></i>
                  </a>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="p-4 sm:p-5 rounded-2xl bg-indigo-600 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg shadow-indigo-600/20">
          <div>
            <h4 class="font-bold text-sm">Бажаєте переглянути всі схожі інструменти в каталозі?</h4>
            <p class="text-xs text-indigo-100 mt-0.5">Ми автоматично встановимо ці фільтри в головній панелі каталогу.</p>
          </div>
          <button type="button" id="wizard-apply-to-catalog" class="px-5 py-3 min-h-[44px] bg-white text-indigo-700 hover:bg-indigo-50 font-bold rounded-xl text-xs transition shrink-0 shadow-sm w-full sm:w-auto">
            Застосувати параметри до каталогу
          </button>
        </div>
      </div>
    `;
  }

  function attachStepEvents() {
    const next1 = document.getElementById('wizard-next-1');
    if (next1) {
      next1.addEventListener('click', () => setStep(2));
      document.querySelectorAll('input[name="wizardResultType"]').forEach(r => {
        r.addEventListener('change', (e) => {
          wizardState.selectedResultType = e.target.value;
          render();
        });
      });
    }

    const prev2 = document.getElementById('wizard-prev-2');
    const next2 = document.getElementById('wizard-next-2');
    if (prev2) prev2.addEventListener('click', () => setStep(1));
    if (next2) {
      next2.addEventListener('click', () => setStep(3));
      document.querySelectorAll('input[name="wizardTask"]').forEach(r => {
        r.addEventListener('change', (e) => {
          wizardState.selectedTask = e.target.value;
          render();
        });
      });
    }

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
      next3.addEventListener('click', () => setStep(4));
      document.querySelectorAll('input[name="wizardBudget"]').forEach(r => {
        r.addEventListener('change', (e) => {
          wizardState.budgetPreference = e.target.value;
          render();
        });
      });
    }

    const applyBtn = document.getElementById('wizard-apply-to-catalog');
    if (applyBtn) {
      applyBtn.addEventListener('click', () => {
        const maxBudgetVal = wizardState.budgetPreference === 'low' ? 20 : (wizardState.budgetPreference === 'free' ? 0 : 100);
        const freeTierVal = wizardState.budgetPreference === 'free'
          ? 'free'
          : (wizardState.requireFreeTier ? 'freemium' : 'all');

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
          const budgetParam = wizardState.budgetPreference === 'free' ? '0' : (wizardState.budgetPreference === 'low' ? '20' : '100');
          window.location.href = `catalog.html?type=${encodeURIComponent(wizardState.selectedResultType)}&task=${encodeURIComponent(wizardState.selectedTask)}&budget=${budgetParam}&freeTier=${freeTierVal}`;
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
