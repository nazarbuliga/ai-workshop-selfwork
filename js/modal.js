/**
 * ===================================================================
 * ШІ-МАЙСТЕРНЯ (AI WORKSHOP) — МОДАЛЬНЕ ВІКНО ДЕТАЛЕЙ ІНСТРУМЕНТУ
 * ===================================================================
 * Відображає повну картку інструменту, умови безкоштовного тарифу,
 * плюси/мінуси, робочий промпт та забезпечує копіювання в буфер обміну.
 */

window.AIWorkshopModal = (function() {
  const modalEl = document.getElementById('tool-details-modal');
  const modalBodyEl = document.getElementById('tool-details-content');

  function open(serviceId) {
    if (!modalEl || !modalBodyEl) return;

    const allServices = window.AIWorkshopCatalog.getAllServices();
    const service = allServices.find(s => s.id === serviceId);
    if (!service) return;

    const isFav = window.AIWorkshopFavorites.getFavorites().includes(service.id);
    const isComp = window.AIWorkshopFavorites.getCompareList().includes(service.id);

    const safeName = window.escapeHtml(service.name);
    const safeTagline = window.escapeHtml(service.tagline);
    const safeDesc = window.escapeHtml(service.description);
    const safePriceLabel = window.escapeHtml(service.priceLabel);
    const safeFreeTierDetails = window.escapeHtml(service.freeTierDetails);
    const safePrompt = window.escapeHtml(service.samplePrompt);

    modalBodyEl.innerHTML = `
      <div class="relative">
        <!-- Верхня панель: назва, бейдж, закриття -->
        <div class="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div class="flex items-center gap-3">
            ${window.AIWorkshopData && window.AIWorkshopData.renderServiceBadge ? window.AIWorkshopData.renderServiceBadge(service, 'w-12 h-12 rounded-2xl shrink-0') : `<div class="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-xl font-bold shadow-md shrink-0" style="background-color: ${service.badgeColor || '#4F46E5'}">${safeName.charAt(0)}</div>`}
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <h3 class="text-xl font-extrabold text-slate-900 dark:text-white">${safeName}</h3>
                <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
                  ★ ${service.rating}
                </span>
                ${service.isCustom ? '<span class="px-2 py-0.5 rounded text-xs font-semibold bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300">Додано користувачем</span>' : ''}
              </div>
              <p class="text-sm text-slate-600 dark:text-slate-400 font-medium mt-0.5">${safeTagline}</p>
            </div>
          </div>
          <button type="button" onclick="AIWorkshopModal.close()" class="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition" aria-label="Закрити модальне вікно">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>

        <div class="py-5 space-y-6 max-h-[70vh] overflow-y-auto pr-1">
          <!-- Опис сервісу -->
          <div>
            <h4 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Про сервіс</h4>
            <p class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">${safeDesc}</p>
          </div>

          <!-- Метадані: типи результату, завдання, ціна -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800">
            <div>
              <div class="text-xs text-slate-500 mb-1">Тип результату:</div>
              <div class="flex flex-wrap gap-1">
                ${service.resultTypes.map(rt => {
                  const def = window.AIWorkshopData.RESULT_TYPES[rt];
                  return `<span class="px-2 py-0.5 rounded text-xs font-medium badge-${rt}">${def ? def.label : rt}</span>`;
                }).join('')}
              </div>
            </div>

            <div>
              <div class="text-xs text-slate-500 mb-1">Сфери застосування:</div>
              <div class="flex flex-wrap gap-1">
                ${service.tasks.map(t => {
                  const taskDef = window.AIWorkshopData.TASKS[t];
                  return `<span class="px-2 py-0.5 rounded text-xs font-medium bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">${taskDef ? taskDef.label : t}</span>`;
                }).join('')}
              </div>
            </div>

            <div>
              <div class="text-xs text-slate-500 mb-1">Вартість:</div>
              <div class="text-sm font-bold text-indigo-600 dark:text-indigo-400">${safePriceLabel}</div>
              <div class="text-[11px] text-slate-500">Популярність: ${service.popularity}%</div>
            </div>
          </div>

          <!-- Безкоштовний тариф -->
          <div class="p-3.5 bg-emerald-50/70 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-800/60">
            <div class="flex items-center gap-2 mb-1.5 text-emerald-800 dark:text-emerald-300 font-bold text-sm">
              <i data-lucide="gift" class="w-4 h-4 text-emerald-600 dark:text-emerald-400"></i>
              Умови безкоштовного тарифу (Free Tier)
            </div>
            <p class="text-xs text-emerald-900 dark:text-emerald-200/90 leading-relaxed">${safeFreeTierDetails}</p>
          </div>

          <!-- Плюси та мінуси -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800">
              <div class="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <i data-lucide="check-circle-2" class="w-4 h-4"></i> Переваги
              </div>
              <ul class="text-xs space-y-1.5 text-slate-700 dark:text-slate-300">
                ${service.pros.map(p => `<li class="flex items-start gap-1.5"><span class="text-emerald-500 font-bold">✓</span> <span>${window.escapeHtml(p)}</span></li>`).join('')}
              </ul>
            </div>

            <div class="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800">
              <div class="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <i data-lucide="alert-circle" class="w-4 h-4"></i> Зверніть увагу
              </div>
              <ul class="text-xs space-y-1.5 text-slate-700 dark:text-slate-300">
                ${service.cons.map(c => `<li class="flex items-start gap-1.5"><span class="text-amber-500 font-bold">•</span> <span>${window.escapeHtml(c)}</span></li>`).join('')}
              </ul>
            </div>
          </div>

          <!-- Зразок готового промпту з копіюванням -->
          <div class="p-4 bg-slate-900 dark:bg-slate-950 rounded-xl border border-slate-800 text-slate-100">
            <div class="flex items-center justify-between gap-2 mb-2">
              <span class="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                <i data-lucide="sparkles" class="w-4 h-4"></i> Перевірений робочий промпт
              </span>
              <button type="button" onclick="AIWorkshopModal.copyPrompt('${service.id}')" id="copy-btn-${service.id}" class="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-lg transition active:scale-95">
                <i data-lucide="copy" class="w-3.5 h-3.5"></i> Скопіювати промпт
              </button>
            </div>
            <pre class="text-xs font-mono text-slate-300 bg-slate-800/80 p-3 rounded-lg overflow-x-auto whitespace-pre-wrap">${safePrompt}</pre>
          </div>
        </div>

        <!-- Нижня панель дій -->
        <div class="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2">
            <button type="button" onclick="AIWorkshopFavorites.toggleFavorite('${service.id}'); AIWorkshopModal.open('${service.id}');" class="px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition ${isFav ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-500 border-rose-200 dark:border-rose-900' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'}">
              <i data-lucide="heart" class="w-4 h-4 ${isFav ? 'fill-rose-500' : ''}"></i>
              ${isFav ? 'В обраному' : 'Додати в обране'}
            </button>

            <button type="button" onclick="AIWorkshopFavorites.toggleCompare('${service.id}'); AIWorkshopModal.open('${service.id}');" class="px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition ${isComp ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 border-indigo-200 dark:border-indigo-900' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'}">
              <i data-lucide="scale" class="w-4 h-4"></i>
              ${isComp ? 'У порівнянні' : 'Додати до порівняння'}
            </button>
          </div>

          <a href="${service.url}" target="_blank" rel="noopener noreferrer" class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 transition shadow-md hover:shadow-indigo-500/25">
            Перейти на офіційний сайт <i data-lucide="external-link" class="w-4 h-4"></i>
          </a>
        </div>
      </div>
    `;

    modalEl.classList.remove('hidden');
    modalEl.classList.add('flex');
    if (window.lucide) window.lucide.createIcons();
  }

  function close() {
    if (modalEl) {
      modalEl.classList.add('hidden');
      modalEl.classList.remove('flex');
    }
  }

  // Копіювання зразка промпту
  function copyPrompt(serviceId) {
    const allServices = window.AIWorkshopCatalog.getAllServices();
    const service = allServices.find(s => s.id === serviceId);
    if (!service || !service.samplePrompt) return;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(service.samplePrompt).then(() => {
        window.showToast('Промпт успішно скопійовано в буфер обміну!', 'success');
        updateCopyBtn(serviceId);
      }).catch(err => {
        fallbackCopy(service.samplePrompt, serviceId);
      });
    } else {
      fallbackCopy(service.samplePrompt, serviceId);
    }
  }

  function fallbackCopy(text, serviceId) {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      window.showToast('Промпт скопійовано в буфер обміну!', 'success');
      updateCopyBtn(serviceId);
    } catch (e) {
      window.showToast('Не вдалося скопіювати текст', 'error');
    }
  }

  function updateCopyBtn(serviceId) {
    const btn = document.getElementById(`copy-btn-${serviceId}`);
    if (btn) {
      btn.innerHTML = `<i data-lucide="check" class="w-3.5 h-3.5"></i> Скопійовано!`;
      btn.classList.remove('bg-indigo-600', 'hover:bg-indigo-700');
      btn.classList.add('bg-emerald-600');
      if (window.lucide) window.lucide.createIcons();
      setTimeout(() => {
        if (btn) {
          btn.innerHTML = `<i data-lucide="copy" class="w-3.5 h-3.5"></i> Скопіювати промпт`;
          btn.classList.add('bg-indigo-600', 'hover:bg-indigo-700');
          btn.classList.remove('bg-emerald-600');
          if (window.lucide) window.lucide.createIcons();
        }
      }, 2000);
    }
  }

  // Закриття по Escape або кліку по фону
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });

  document.addEventListener('click', (e) => {
    if (modalEl && e.target === modalEl) close();
  });

  return {
    open,
    close,
    copyPrompt
  };
})();
