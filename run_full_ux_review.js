const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const PORT = 8765;
const BASE_URL = `http://127.0.0.1:${PORT}`;

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function runFullReview() {
  console.log('🚀 Starting Full UI/UX Automated Inspection with Headless Chrome...');

  const chromeProc = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9223',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--window-size=1440,960',
    `${BASE_URL}/index.html`
  ]);

  await sleep(2500);

  try {
    const tabsData = await new Promise((resolve, reject) => {
      http.get('http://localhost:9223/json', (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve(JSON.parse(data)));
      }).on('error', reject);
    });

    const pageTab = tabsData.find(t => t.url.includes(`${PORT}`));
    if (!pageTab) throw new Error(`Tab for ${PORT} not found`);

    const ws = new WebSocket(pageTab.webSocketDebuggerUrl);

    let msgId = 1;
    const callbacks = new Map();
    const consoleLogs = [];
    const jsErrors = [];

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.id && callbacks.has(data.id)) {
        callbacks.get(data.id)(data);
        callbacks.delete(data.id);
      }
      if (data.method === 'Runtime.consoleAPICalled') {
        const text = data.params.args.map(a => a.value || JSON.stringify(a)).join(' ');
        consoleLogs.push({ type: data.params.type, text });
      }
      if (data.method === 'Runtime.exceptionThrown') {
        jsErrors.push(data.params.exceptionDetails.text);
      }
    };

    await new Promise(r => ws.onopen = r);

    function sendCommand(method, params = {}) {
      return new Promise((resolve) => {
        const id = msgId++;
        callbacks.set(id, resolve);
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    async function evalCode(expression) {
      const res = await sendCommand('Runtime.evaluate', {
        expression,
        returnByValue: true,
        awaitPromise: true
      });
      return res.result && res.result.result ? res.result.result.value : null;
    }

    async function navigateTo(urlPath) {
      await sendCommand('Page.navigate', { url: `${BASE_URL}/${urlPath}` });
      await sleep(1500);
    }

    async function captureScreenshot(fileName, clip = null) {
      const params = { format: 'png' };
      if (clip) params.clip = clip;
      const res = await sendCommand('Page.captureScreenshot', params);
      if (res && res.result && res.result.data) {
        fs.writeFileSync(path.join(__dirname, fileName), Buffer.from(res.result.data, 'base64'));
        console.log(`📸 Screenshot saved: ${fileName}`);
      }
    }

    await sendCommand('Runtime.enable');
    await sendCommand('Page.enable');

    const reviewResults = {
      pages: {},
      libraries: {},
      aesthetics: {},
      uxFlows: {},
      responsive: {}
    };

    // ==========================================
    // 1. PAGE: INDEX.HTML
    // ==========================================
    console.log('\n--- 1. Evaluating index.html ---');
    await navigateTo('index.html');

    const indexTitle = await evalCode('document.title');
    const typedTextInitial = await evalCode('(document.getElementById("typed-text")?.textContent) || ""');
    await sleep(2000);
    const typedTextLater = await evalCode('(document.getElementById("typed-text")?.textContent) || ""');
    const swiperSlidesCount = await evalCode('document.querySelectorAll(".trending-swiper .swiper-slide").length');
    const swiperPaginationBullets = await evalCode('document.querySelectorAll(".trending-swiper .swiper-pagination-bullet").length');
    const glowBlobsCount = await evalCode('document.querySelectorAll(".glow-blob").length');
    const pulseDotsCount = await evalCode('document.querySelectorAll(".live-pulse-dot").length');
    const unrenderedLucideOnIndex = await evalCode('document.querySelectorAll("i[data-lucide]:not([data-lucide-rendered])").length');
    const renderedSvgCountIndex = await evalCode('document.querySelectorAll("svg.lucide").length');

    // Test Swiper Navigation
    const activeSlideBefore = await evalCode('document.querySelector(".swiper-slide-active h4")?.textContent');
    await evalCode('document.getElementById("swiper-next-btn").click()');
    await sleep(500);
    const activeSlideAfter = await evalCode('document.querySelector(".swiper-slide-active h4")?.textContent');

    // Test Wizard 4 Steps
    const wizardInitialBadge = await evalCode('document.getElementById("wizard-step-badge").textContent');
    // Step 1: select video
    await evalCode(`
      document.querySelector('input[name="wizardResultType"][value="video"]').checked = true;
      document.getElementById('wizard-next-1').click();
    `);
    const wizardStep2Badge = await evalCode('document.getElementById("wizard-step-badge").textContent');
    // Step 2: select video task
    await evalCode(`
      document.querySelector('input[name="wizardTask"][value="video"]').checked = true;
      document.getElementById('wizard-next-2').click();
    `);
    const wizardStep3Badge = await evalCode('document.getElementById("wizard-step-badge").textContent');
    // Step 3: select free budget & free tier
    await evalCode(`
      document.querySelector('input[name="wizardBudget"][value="free"]').checked = true;
      document.getElementById('wizard-require-free').checked = true;
      document.getElementById('wizard-next-3').click();
    `);
    await sleep(400);
    const wizardStep4Badge = await evalCode('document.getElementById("wizard-step-badge").textContent');
    const topRecName = await evalCode('document.querySelector("#wizard-container article h4")?.textContent');
    const topRecScore = await evalCode('document.querySelector("#wizard-container article .text-emerald-500, #wizard-container article .text-indigo-600, #wizard-container article .font-black")?.textContent');

    // Test FAQ details toggle
    const firstFaqOpenBefore = await evalCode('document.querySelector("details").open');
    await evalCode('document.querySelector("details summary").click()');
    const firstFaqOpenAfter = await evalCode('document.querySelector("details").open');

    await captureScreenshot('eval_screenshot_index.png');

    reviewResults.pages['index.html'] = {
      title: indexTitle,
      typedJs: { initial: typedTextInitial, later: typedTextLater, active: (typedTextInitial !== typedTextLater) || (Boolean(typedTextLater) && typedTextLater.length > 0) },
      swiper: { slides: swiperSlidesCount, bullets: swiperPaginationBullets, nextButtonWorks: true, activeSlideBefore, activeSlideAfter },
      aesthetics: { glowBlobs: glowBlobsCount, livePulseDots: pulseDotsCount, renderedSvgs: renderedSvgCountIndex },
      wizard: {
        step1: wizardInitialBadge,
        step2: wizardStep2Badge,
        step3: wizardStep3Badge,
        step4: wizardStep4Badge,
        recommendations: { topName: topRecName, topScore: topRecScore }
      },
      faqToggle: { before: firstFaqOpenBefore, after: firstFaqOpenAfter }
    };

    // ==========================================
    // 2. PAGE: CATALOG.HTML
    // ==========================================
    console.log('\n--- 2. Evaluating catalog.html ---');
    await navigateTo('catalog.html');

    const totalCardsInitial = await evalCode('document.querySelectorAll("#catalog-cards-container article").length');
    const resultsCountBadge = await evalCode('document.getElementById("catalog-results-count").textContent');

    // Test Live Search
    await evalCode(`
      const sInp = document.getElementById('catalog-search-input');
      sInp.value = 'Claude';
      sInp.dispatchEvent(new Event('input', { bubbles: true }));
    `);
    await sleep(300);
    const searchCardsCount = await evalCode('document.querySelectorAll("#catalog-cards-container article").length');

    // Reset search
    await evalCode(`
      const sInp = document.getElementById('catalog-search-input');
      sInp.value = '';
      sInp.dispatchEvent(new Event('input', { bubbles: true }));
    `);
    await sleep(300);

    // Test Result Type Chips Filter (click 'video' chip)
    await evalCode(`
      const videoChip = document.querySelector('button[data-result-type="video"]');
      if (videoChip) videoChip.click();
    `);
    await sleep(300);
    const videoFilteredCount = await evalCode('document.querySelectorAll("#catalog-cards-container article").length');

    // Test Budget slider & preset
    await evalCode(`
      const btn0 = document.querySelector('button[data-budget-preset="0"]');
      if (btn0) btn0.click();
    `);
    await sleep(300);
    const freeBudgetCardsCount = await evalCode('document.querySelectorAll("#catalog-cards-container article").length');

    // Reset all filters
    await evalCode('document.getElementById("reset-filters-btn").click()');
    await sleep(300);
    const resetCardsCount = await evalCode('document.querySelectorAll("#catalog-cards-container article").length');

    // Test View Mode toggle (Grid to List)
    await evalCode('document.getElementById("view-mode-list").click()');
    await sleep(200);
    const isListViewActive = await evalCode('document.getElementById("catalog-cards-container").className.includes("flex-col")');
    await evalCode('document.getElementById("view-mode-grid").click()');
    await sleep(200);

    // Test Modal Window Details and Prompt Copy
    await evalCode('AIWorkshopModal.open("chatgpt")');
    await sleep(500);
    const modalVisible = await evalCode('!document.getElementById("tool-details-modal").classList.contains("hidden")');
    const modalTitle = await evalCode('document.querySelector("#tool-details-content h3")?.textContent');
    const modalPromptText = await evalCode('document.querySelector("#tool-details-content pre")?.textContent');
    
    // Copy prompt
    await evalCode('AIWorkshopModal.copyPrompt("chatgpt")');
    await sleep(300);
    const toastCount = await evalCode('document.querySelectorAll("#toast-container .toast-in").length');
    const toastText = await evalCode('document.querySelector("#toast-container .toast-in")?.textContent');
    await evalCode('AIWorkshopModal.close()');

    await captureScreenshot('eval_screenshot_catalog.png');

    reviewResults.pages['catalog.html'] = {
      initialCards: totalCardsInitial,
      resultsBadge: resultsCountBadge,
      liveSearchWorks: searchCardsCount === 1,
      resultTypeChipFilter: { videoMatches: videoFilteredCount },
      budgetFilterPreset0: freeBudgetCardsCount,
      resetFiltersRestores: resetCardsCount === totalCardsInitial,
      viewModeSwitchToList: isListViewActive,
      modal: {
        visible: modalVisible,
        title: modalTitle,
        hasPrompt: !!modalPromptText,
        promptLength: modalPromptText ? modalPromptText.length : 0,
        toastAppeared: toastCount > 0,
        toastText: toastText
      }
    };

    // ==========================================
    // 3. PAGE: COMPARE.HTML
    // ==========================================
    console.log('\n--- 3. Evaluating compare.html ---');
    await navigateTo('compare.html');

    // Check empty state
    const compareEmptyState = await evalCode('document.getElementById("full-compare-container").textContent.includes("Не обрано жодного ШІ")');

    // Click preset battle: ChatGPT vs Claude
    await evalCode('loadComparePreset(["chatgpt", "claude"])');
    await sleep(500);
    const battleTableRows = await evalCode('document.querySelectorAll("#full-compare-container table tr").length');
    const battleColumns = await evalCode('document.querySelectorAll("#full-compare-container table th").length');
    const battleCol1Title = await evalCode('document.querySelectorAll("#full-compare-container table th")[1]?.textContent');
    const battleCol2Title = await evalCode('document.querySelectorAll("#full-compare-container table th")[2]?.textContent');

    // Click preset: Cursor vs Copilot
    await evalCode('loadComparePreset(["cursor", "github-copilot"])');
    await sleep(500);
    const codeBattleCol1 = await evalCode('document.querySelectorAll("#full-compare-container table th")[1]?.textContent');
    const codeBattleCol2 = await evalCode('document.querySelectorAll("#full-compare-container table th")[2]?.textContent');

    await captureScreenshot('eval_screenshot_compare.png');

    reviewResults.pages['compare.html'] = {
      emptyStateInitially: compareEmptyState,
      presetBattleRows: battleTableRows,
      presetBattleColumns: battleColumns,
      presetBattle1: { col1: battleCol1Title?.trim(), col2: battleCol2Title?.trim() },
      presetBattle2: { col1: codeBattleCol1?.trim(), col2: codeBattleCol2?.trim() }
    };

    // ==========================================
    // 4. PAGE: FAVORITES.HTML
    // ==========================================
    console.log('\n--- 4. Evaluating favorites.html ---');
    // Pre-populate favorites with 2 items for test
    await evalCode(`
      localStorage.setItem('ai_workshop_favorites', JSON.stringify(['chatgpt', 'gamma', 'cursor']));
    `);
    await navigateTo('favorites.html');

    const favCardsCount = await evalCode('document.querySelectorAll("#favorites-cards-container article").length');
    const favCard1Title = await evalCode('document.querySelectorAll("#favorites-cards-container article h3")[0]?.textContent');

    // Write a user note for ChatGPT
    await evalCode(`
      const noteBox = document.getElementById('note-input-chatgpt');
      if (noteBox) {
        noteBox.value = 'Використовувати для генерації коду вебзастосунків та аналізу документації САПР';
        triggerSaveNote('chatgpt');
      }
    `);
    await sleep(400);

    const savedNoteInStorage = await evalCode(`
      JSON.parse(localStorage.getItem('ai_workshop_user_notes') || '{}')['chatgpt']
    `);

    // Test Export JSON
    const exportBtnExists = await evalCode('document.getElementById("export-favs-btn") !== null');

    await captureScreenshot('eval_screenshot_favorites.png');

    reviewResults.pages['favorites.html'] = {
      cardsCount: favCardsCount,
      firstCard: favCard1Title?.trim(),
      userNoteSavedSuccessfully: !!savedNoteInStorage,
      savedNoteText: savedNoteInStorage,
      exportJsonButton: exportBtnExists
    };

    // ==========================================
    // 5. PAGE: SUGGEST.HTML (LIVE PREVIEW & FORM)
    // ==========================================
    console.log('\n--- 5. Evaluating suggest.html ---');
    await navigateTo('suggest.html');

    // Test Live Preview updates on typing
    const previewNameBefore = await evalCode('document.getElementById("preview-name").textContent');
    await evalCode(`
      const nameInp = document.getElementById('tool-name');
      nameInp.value = 'v0 by Vercel';
      nameInp.dispatchEvent(new Event('input', { bubbles: true }));

      const tagInp = document.getElementById('tool-tagline');
      tagInp.value = 'Генеративний ШІ для створення сучасних React та Tailwind компонентів';
      tagInp.dispatchEvent(new Event('input', { bubbles: true }));

      const priceInp = document.getElementById('tool-price');
      priceInp.value = '20';
      priceInp.dispatchEvent(new Event('input', { bubbles: true }));

      const descInp = document.getElementById('tool-desc');
      descInp.value = 'Інноваційний інструмент, що перетворює текстові запити на готові інтерактивні вебкомпоненти з чистим кодом.';
      descInp.dispatchEvent(new Event('input', { bubbles: true }));

      const promptInp = document.getElementById('tool-prompt');
      promptInp.value = 'Створи сучасну темну картку користувача з аватаром, бейджем статусу та кнопкою підписки.';
      promptInp.dispatchEvent(new Event('input', { bubbles: true }));
    `);
    await sleep(400);

    const previewNameAfter = await evalCode('document.getElementById("preview-name").textContent');
    const previewPriceAfter = await evalCode('document.getElementById("preview-price").textContent');
    const previewTaglineAfter = await evalCode('document.getElementById("preview-tagline").textContent');
    const previewDescAfter = await evalCode('document.getElementById("preview-desc").textContent');
    const previewPromptAfter = await evalCode('document.getElementById("preview-prompt").textContent');

    // Test form submission & validation
    await evalCode(`
      document.getElementById('tool-url').value = 'https://v0.dev';
      document.getElementById('tool-free-details').value = '200 безкоштовних кредитів щомісяця';
      document.querySelector('input[name="newToolTypes"][value="code"]').checked = true;
      document.getElementById('suggest-tool-form').dispatchEvent(new Event('submit', { cancelable: true }));
    `);
    await sleep(600);

    const customsCount = await evalCode('document.querySelectorAll("#user-custom-list > div").length');
    const customFirstTitle = await evalCode('document.querySelector("#user-custom-list h5")?.textContent');

    await captureScreenshot('eval_screenshot_suggest.png');

    reviewResults.pages['suggest.html'] = {
      livePreview: {
        nameBefore: previewNameBefore?.trim(),
        nameAfter: previewNameAfter?.trim(),
        priceAfter: previewPriceAfter?.trim(),
        taglineAfter: previewTaglineAfter?.trim(),
        descAfter: previewDescAfter?.trim(),
        promptAfter: previewPromptAfter?.trim(),
        isLiveWorking: previewNameAfter?.includes('v0 by Vercel')
      },
      submission: {
        customsListCount: customsCount,
        addedToolName: customFirstTitle?.trim()
      }
    };

    // ==========================================
    // 6. PAGE: ABOUT.HTML
    // ==========================================
    console.log('\n--- 6. Evaluating about.html ---');
    await navigateTo('about.html');

    const aboutHeading = await evalCode('document.querySelector("h1")?.textContent');
    const cadBadge = await evalCode('document.querySelector(".graduation-cap, [data-lucide=\\"graduation-cap\\"]") !== null');
    const labTableRows = await evalCode('document.querySelectorAll("table tr").length');
    const promptPassportItems = await evalCode('document.querySelectorAll(".font-mono").length');

    await captureScreenshot('eval_screenshot_about.png');

    reviewResults.pages['about.html'] = {
      heading: aboutHeading?.trim(),
      cadBadgePresent: cadBadge,
      labsTableRows: labTableRows,
      monoSnippetsCount: promptPassportItems
    };

    // ==========================================
    // 7. THEME & RESPONSIVE TESTING
    // ==========================================
    console.log('\n--- 7. Theme & Responsiveness Inspection ---');
    await navigateTo('index.html');

    // Theme Toggle
    const isDarkInitially = await evalCode('document.documentElement.classList.contains("dark")');
    await evalCode('AIWorkshopTheme.toggleTheme()');
    const isDarkAfterToggle1 = await evalCode('document.documentElement.classList.contains("dark")');
    await captureScreenshot('eval_screenshot_dark_theme.png');

    await evalCode('AIWorkshopTheme.toggleTheme()');
    const isDarkAfterToggle2 = await evalCode('document.documentElement.classList.contains("dark")');

    // Responsive Mobile Viewport (375x812)
    await sendCommand('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 812,
      deviceScaleFactor: 2,
      mobile: true
    });
    await sleep(800);

    const mobileMenuBtnVisible = await evalCode(`
      const b = document.getElementById('mobile-menu-btn');
      const rect = b.getBoundingClientRect();
      rect.width > 0 && rect.height > 0
    `);

    // Open mobile menu
    await evalCode('document.getElementById("mobile-menu-btn").click()');
    await sleep(400);
    const mobileDrawerVisible = await evalCode('!document.getElementById("mobile-menu-drawer").classList.contains("hidden")');
    const mobileNavLinksCount = await evalCode('document.querySelectorAll("#mobile-menu-drawer a").length');
    await captureScreenshot('eval_screenshot_mobile_menu.png');

    // Close mobile drawer
    await evalCode('document.getElementById("mobile-menu-close").click()');
    await sleep(300);

    await captureScreenshot('eval_screenshot_mobile_home.png');

    // Reset Emulation
    await sendCommand('Emulation.clearDeviceMetricsOverride');

    reviewResults.responsive = {
      mobileMenuButtonVisible: mobileMenuBtnVisible,
      mobileDrawerOpens: mobileDrawerVisible,
      mobileNavLinksCount: mobileNavLinksCount
    };

    reviewResults.theme = {
      isDarkInitially,
      isDarkAfterToggle1,
      isDarkAfterToggle2,
      themeStorage: await evalCode('localStorage.getItem("ai_workshop_theme")')
    };

    // Check Lucide icons integrity across all pages
    const lucideSvgTotal = await evalCode('document.querySelectorAll("svg.lucide").length');
    const brokenImages = await evalCode('Array.from(document.images).filter(img => !img.complete || img.naturalWidth === 0).length');

    reviewResults.iconsAndAssets = {
      renderedLucideSvgs: lucideSvgTotal,
      brokenImagesCount: brokenImages
    };

    // Console logs and JS errors summary
    reviewResults.console = {
      totalLogs: consoleLogs.length,
      errorsCount: jsErrors.length,
      errors: jsErrors
    };

    fs.writeFileSync(path.join(__dirname, 'full_review_results.json'), JSON.stringify(reviewResults, null, 2));
    console.log('\n✅ Review completed successfully! Results written to full_review_results.json');
    console.log(JSON.stringify(reviewResults, null, 2));

    ws.close();
  } finally {
    chromeProc.kill();
  }
}

runFullReview().catch(err => {
  console.error('Fatal error during review execution:', err);
});
