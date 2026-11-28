/**
 * ===================================================================
 * ШІ-МАЙСТЕРНЯ (AI WORKSHOP) — МОДАЛЬНЕ ВІКНО ДЕТАЛЕЙ ІНСТРУМЕНТУ
 * ===================================================================
 * Відображає повну картку інструменту, умови безкоштовного тарифу,
 * плюси/мінуси, робочий промпт та забезпечує копіювання в буфер обміну
 * з доступною навігацією з клавіатури (WCAG 2.2).
 */

window.AIWorkshopModal = (function() {
  const modalEl = document.getElementById('tool-details-modal');
  const modalBodyEl = document.getElementById('tool-details-content');
  let lastFocusedEl = null;

  function open(serviceId) {
    if (!modalEl || !modalBodyEl) return;

    const service = window.AIWorkshopData.getServiceById(serviceId);
    if (!service) return;

    if (modalEl.classList.contains('hidden')) {
      lastFocusedEl = document.activeElement;
    }

    const esc = window.AIWorkshopData.escapeHtml;
    const safeUrl = window.AIWorkshopData.sanitizeUrl(service.url);
    const isFav = window.AIWorkshopFavorites.getFavorites().includes(service.id);
    const isComp = window.AIWorkshopFavorites.getCompareList().includes(service.id);

    const safeName = esc(service.name);
    const safeTagline = esc(service.tagline);
    const safeDesc = esc(service.description);
    const safePriceLabel = esc(service.priceLabel);
    const safeFreeTierDetails = esc(service.freeTierDetails);
    const safePrompt = esc(service.samplePrompt);

    modalBodyEl.innerHTML = `
      <div class="relative">
        <div class="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div class="flex items-center gap-3 min-w-0">
            ${window.AIWorkshopData.renderServiceBadge(service, 'w-12 h-12 rounded-2xl shrink-0')}
            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <h2 id="tool-modal-title" class="text-xl font-extrabold text-slate-900 dark:text-white">${safeName}</h2>
                <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60">
                  ★ ${esc(service.rating)}
                </span>
                ${service.isCustom ? '<span class="px-2 py-0.5 rounded text-xs font-semibold bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300">Додано користувачем</span>' : ''}
              </div>
              <p class="text-sm text-slate-600 dark:text-slate-400 font-medium mt-0.5">${safeTagline}</p>
            </div>
          </div>
          <button type="button" id="modal-close-btn" onclick="AIWorkshopModal.close()" class="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0" aria-label="Закрити модальне вікно">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>

        <div class="py-5 space-y-6 max-h-[68vh] overflow-y-auto pr-1">
          <div>
            <h3 class="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">Про сервіс</h3>
            <p class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">${safeDesc}</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-800">
            <div>
              <div class="text-xs text-slate-600 dark:text-slate-400 mb-1">Тип результату:</div>
              <div class="flex flex-wrap gap-1">
                ${(service.resultTypes || []).map(rt => {
                  const def = window.AIWorkshopData.RESULT_TYPES[rt];
                  return `<span class="px-2 py-0.5 rounded text-xs font-semibold badge-${esc(rt)}">${esc(def ? def.label : rt)}</span>`;
                }).join('')}
              </div>
            </div>

            <div>
              <div class="text-xs text-slate-600 dark:text-slate-400 mb-1">Сфери застосування:</div>
              <div class="flex flex-wrap gap-1">
                ${(service.tasks || []).map(t => {
                  const taskDef = window.AIWorkshopData.TASKS[t];
                  return `<span class="px-2 py-0.5 rounded text-xs font-medium bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200">${esc(taskDef ? taskDef.label : t)}</span>`;
                }).join('')}
              </div>
            </div>

            <div>
              <div class="text-xs text-slate-600 dark:text-slate-400 mb-1">Вартість:</div>
              <div class="text-sm font-bold text-indigo-700 dark:text-indigo-400">${safePriceLabel}</div>
              <div class="text-[11px] text-slate-600 dark:text-slate-400">Популярність: ${esc(service.popularity)}%</div>
            </div>
          </div>

          <div class="p-3.5 bg-emerald-50/80 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-800/60">
            <div class="flex items-center gap-2 mb-1.5 text-emerald-800 dark:text-emerald-300 font-bold text-sm">
              <i data-lucide="gift" class="w-4 h-4 text-emerald-700 dark:text-emerald-400"></i>
              Умови безкоштовного тарифу (Free Tier)
            </div>
            <p class="text-xs text-emerald-900 dark:text-emerald-200/90 leading-relaxed">${safeFreeTierDetails}</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800">
              <div class="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <i data-lucide="check-circle-2" class="w-4 h-4"></i> Переваги
              </div>
              <ul class="text-xs space-y-1.5 text-slate-700 dark:text-slate-300">
                ${(service.pros || []).map(p => `<li class="flex items-start gap-1.5"><span class="text-emerald-600 dark:text-emerald-400 font-bold">✓</span> <span>${esc(p)}</span></li>`).join('')}
              </ul>
            </div>

            <div class="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800">
              <div class="text-xs font-bold text-amber-800 dark:text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <i data-lucide="alert-circle" class="w-4 h-4"></i> Зверніть увагу
              </div>
              <ul class="text-xs space-y-1.5 text-slate-700 dark:text-slate-300">
                ${(service.cons || []).map(c => `<li class="flex items-start gap-1.5"><span class="text-amber-700 dark:text-amber-400 font-bold">•</span> <span>${esc(c)}</span></li>`).join('')}
              </ul>
            </div>
          </div>

          <div class="p-4 bg-slate-900 dark:bg-slate-950 rounded-xl border border-slate-800 text-slate-100">
            <div class="flex items-center justify-between gap-2 mb-2 flex-wrap">
              <span class="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                <i data-lucide="sparkles" class="w-4 h-4"></i> Перевірений робочий промпт
              </span>
              <button type="button" onclick="AIWorkshopModal.copyPrompt('${esc(service.id)}')" id="copy-btn-${esc(service.id)}" class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-lg transition active:scale-95">
                <i data-lucide="copy" class="w-3.5 h-3.5"></i> Скопіювати промпт
              </button>
            </div>
            <pre class="text-xs font-mono text-slate-200 bg-slate-800/90 p-3 rounded-lg overflow-x-auto whitespace-pre-wrap">${safePrompt}</pre>
          </div>
        </div>

        <div class="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2 flex-wrap">
            <button type="button" onclick="AIWorkshopFavorites.toggleFavorite('${esc(service.id)}'); AIWorkshopModal.open('${esc(service.id)}');" class="px-3.5 py-2.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition ${isFav ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'}">
              <i data-lucide="heart" class="w-4 h-4 ${isFav ? 'fill-rose-500' : ''}"></i>
              ${isFav ? 'В обраному' : 'Додати в обране'}
            </button>

            <button type="button" onclick="AIWorkshopFavorites.toggleCompare('${esc(service.id)}'); AIWorkshopModal.open('${esc(service.id)}');" class="px-3.5 py-2.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition ${isComp ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-900' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'}">
              <i data-lucide="scale" class="w-4 h-4"></i>
              ${isComp ? 'У порівнянні' : 'Додати до порівняння'}
            </button>
          </div>

          <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 transition shadow-md hover:shadow-indigo-500/25">
            Перейти на офіційний сайт <i data-lucide="external-link" class="w-4 h-4"></i>
          </a>
        </div>
      </div>
    `;

    modalEl.classList.remove('hidden');
    modalEl.classList.add('flex');
    document.body.classList.add('overflow-hidden');

    if (window.lucide) {
      window.lucide.createIcons({ nodes: [modalBodyEl] });
    }
    if (window.AIWorkshopAnalytics) {
      window.AIWorkshopAnalytics.trackEvent('tool_open', { id: service.id });
    }

    const closeBtn = document.getElementById('modal-close-btn');
    if (closeBtn) closeBtn.focus();
  }

  function close() {
    if (modalEl && !modalEl.classList.contains('hidden')) {
      modalEl.classList.add('hidden');
      modalEl.classList.remove('flex');
      document.body.classList.remove('overflow-hidden');
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        lastFocusedEl.focus();
      }
    }
  }

  function copyPrompt(serviceId) {
    const service = window.AIWorkshopData.getServiceById(serviceId);
    if (!service || !service.samplePrompt) return;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(service.samplePrompt).then(() => {
        window.showToast('Промпт успішно скопійовано в буфер обміну!', 'success');
        updateCopyBtn(serviceId);
      }).catch(() => {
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
      if (window.lucide) window.lucide.createIcons({ nodes: [btn] });
      setTimeout(() => {
        if (btn && document.body.contains(btn)) {
          btn.innerHTML = `<i data-lucide="copy" class="w-3.5 h-3.5"></i> Скопіювати промпт`;
          btn.classList.add('bg-indigo-600', 'hover:bg-indigo-700');
          btn.classList.remove('bg-emerald-600');
          if (window.lucide) window.lucide.createIcons({ nodes: [btn] });
        }
      }, 2000);
    }
  }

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
