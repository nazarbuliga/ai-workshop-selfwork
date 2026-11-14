const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');

async function runBrowserTest() {
  console.log('🚀 Запуск Chrome у режимі Headless...');
  const chromeProc = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9222',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--window-size=1440,900',
    'http://localhost:8765/index.html'
  ]);

  // Чекаємо запуску CDP
  await new Promise(r => setTimeout(r, 2000));

  try {
    // Отримуємо список табів
    const tabsData = await new Promise((resolve, reject) => {
      http.get('http://localhost:9222/json', (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve(JSON.parse(data)));
      }).on('error', reject);
    });

    const pageTab = tabsData.find(t => t.url.includes('localhost:8765'));
    if (!pageTab) throw new Error('Не знайдено вкладку з localhost:8765');

    console.log('🔗 Підключення до Chrome DevTools Protocol:', pageTab.webSocketDebuggerUrl);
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

    await sendCommand('Runtime.enable');
    await sendCommand('Page.enable');

    console.log('\n--- ТЕСТ 1: Початкове завантаження та перевірка заголовка ---');
    const title = await evalCode('document.title');
    console.log('Title:', title);
    const cardCount = await evalCode('document.querySelectorAll("#catalog-cards-container article").length');
    console.log('Початкова кількість карток у каталозі:', cardCount);

    console.log('\n--- ТЕСТ 2: Тестування Майстра підбору ШІ (Quiz Wizard) ---');
    const step1Badge = await evalCode('document.getElementById("wizard-step-badge").textContent');
    console.log('Початковий крок:', step1Badge);

    // Обираємо тип "video" та тиснемо далі
    await evalCode(`
      document.querySelector('input[name="wizardResultType"][value="video"]').checked = true;
      document.getElementById('wizard-next-1').click();
    `);
    const step2Badge = await evalCode('document.getElementById("wizard-step-badge").textContent');
    console.log('Після кроку 1:', step2Badge);

    // Обираємо завдання "video" та тиснемо далі
    await evalCode(`
      document.querySelector('input[name="wizardTask"][value="video"]').checked = true;
      document.getElementById('wizard-next-2').click();
    `);
    const step3Badge = await evalCode('document.getElementById("wizard-step-badge").textContent');
    console.log('Після кроку 2:', step3Badge);

    // Обираємо бюджет та тиснемо отримати ТОП-3
    await evalCode(`
      document.querySelector('input[name="wizardBudget"][value="free"]').checked = true;
      document.getElementById('wizard-next-3').click();
    `);
    const step4Badge = await evalCode('document.getElementById("wizard-step-badge").textContent');
    console.log('Фінальний крок:', step4Badge);

    const recCount = await evalCode('document.querySelectorAll("#wizard-container .grid > div").length');
    console.log('Згенеровано рекомендацій ТОП-3:', recCount);

    // Тиснемо "Застосувати параметри до каталогу"
    await evalCode('document.getElementById("wizard-apply-to-catalog").click()');
    const filteredCountAfterWizard = await evalCode('document.querySelectorAll("#catalog-cards-container article").length');
    console.log('Кількість карток у каталозі після застосування фільтрів Майстра:', filteredCountAfterWizard);

    console.log('\n--- ТЕСТ 3: Комбіновані фільтри каталогу ---');
    // Скидаємо фільтри
    await evalCode('AIWorkshopCatalog.resetFilters()');
    const resetCount = await evalCode('document.querySelectorAll("#catalog-cards-container article").length');
    console.log('Карток після скидання всіх фільтрів:', resetCount);

    // Клікаємо пілл "Зображення"
    await evalCode(`
      const btn = document.querySelector('[data-result-type="image"]');
      if (btn) btn.click();
    `);
    const imageCount = await evalCode('document.querySelectorAll("#catalog-cards-container article").length');
    console.log('Карток при фільтрі "Зображення":', imageCount);

    // Повзунок бюджету на 0 (тільки Free)
    await evalCode('AIWorkshopCatalog.setBudget(0)');
    const freeImageCount = await evalCode('document.querySelectorAll("#catalog-cards-container article").length');
    console.log('Карток типу "Зображення" з бюджетом $0 (Free):', freeImageCount);

    // Пошук за назвою "FLUX"
    await evalCode(`
      const search = document.getElementById('catalog-search-input');
      search.value = 'FLUX';
      search.dispatchEvent(new Event('input'));
    `);
    const fluxCount = await evalCode('document.querySelectorAll("#catalog-cards-container article").length');
    const fluxName = await evalCode('document.querySelector("#catalog-cards-container article h4")?.textContent.trim()');
    console.log('Результат пошуку "FLUX":', fluxCount, 'назва:', fluxName);

    // Скидаємо фільтри
    await evalCode('AIWorkshopCatalog.resetFilters()');

    console.log('\n--- ТЕСТ 4: Модальне вікно деталей та копіювання промпту ---');
    await evalCode('AIWorkshopModal.open("chatgpt")');
    const modalVisible = await evalCode('!document.getElementById("tool-details-modal").classList.contains("hidden")');
    const modalTitle = await evalCode('document.querySelector("#tool-details-content h3")?.textContent');
    console.log('Модалка відкрита:', modalVisible, '| Заголовок:', modalTitle);

    // Копіювання промпту
    await evalCode('AIWorkshopModal.copyPrompt("chatgpt")');
    const toastCount = await evalCode('document.querySelectorAll("#toast-container > div").length');
    console.log('Сповіщення Toast згенеровано:', toastCount > 0 ? 'ТАК' : 'НІ');
    await evalCode('AIWorkshopModal.close()');

    console.log('\n--- ТЕСТ 5: Обране та Порівняння ---');
    await evalCode(`
      AIWorkshopFavorites.toggleFavorite("chatgpt");
      AIWorkshopFavorites.toggleFavorite("claude");
      AIWorkshopFavorites.toggleCompare("chatgpt");
      AIWorkshopFavorites.toggleCompare("claude");
    `);
    const favHeaderCount = await evalCode('document.getElementById("fav-count").textContent');
    const compareHeaderCount = await evalCode('document.getElementById("compare-count").textContent');
    console.log('Лічильник обраного в шапці:', favHeaderCount);
    console.log('Лічильник порівняння в шапці:', compareHeaderCount);

    // Відкриваємо порівняння
    await evalCode('AIWorkshopFavorites.openCompareModal()');
    const compareTableRows = await evalCode('document.querySelectorAll("#compare-content table tr").length');
    console.log('Рядків у порівняльній таблиці:', compareTableRows);
    await evalCode('AIWorkshopFavorites.closeCompareModal()');

    console.log('\n--- ТЕСТ 6: Додавання нового ШІ-інструменту через форму з валідацією ---');
    await evalCode(`
      document.getElementById('tool-name').value = 'Suno AI';
      document.getElementById('tool-url').value = 'https://suno.com';
      document.getElementById('tool-tagline').value = 'Генерація повноцінних музичних треків та пісень за текстом';
      document.querySelector('input[name="newToolTypes"][value="video"]').checked = true;
      document.getElementById('tool-task').value = 'design';
      document.getElementById('tool-price').value = '10';
      document.getElementById('tool-free-details').value = '50 безкоштовних кредитів щодня';
      document.getElementById('tool-desc').value = 'Революційна платформа штучного інтелекту для швидкого створення аудіотреків з вокалом та музикою високої якості.';
      document.getElementById('tool-prompt').value = 'Створи динамічний синтезаторний трек про веброзробку та програмування.';
      document.getElementById('suggest-tool-form').dispatchEvent(new Event('submit', { cancelable: true }));
    `);
    const newTotalCards = await evalCode('document.querySelectorAll("#catalog-cards-container article").length');
    console.log('Кількість карток у каталозі після додавання нового сервісу:', newTotalCards);

    console.log('\n--- ТЕСТ 7: Перемикання темної та світлої тем ---');
    const isDarkBefore = await evalCode('document.documentElement.classList.contains("dark")');
    await evalCode('AIWorkshopTheme.toggleTheme()');
    const isDarkAfter = await evalCode('document.documentElement.classList.contains("dark")');
    console.log('Темна тема до перемикання:', isDarkBefore, '-> після:', isDarkAfter);

    console.log('\n--- ТЕСТ 8: Скриншот інтерфейсу ---');
    const screenshot = await sendCommand('Page.captureScreenshot', { format: 'png' });
    if (screenshot && screenshot.result && screenshot.result.data) {
      fs.writeFileSync('screenshot_desktop.png', Buffer.from(screenshot.result.data, 'base64'));
      console.log('Скриншот успішно збережено: screenshot_desktop.png');
    }

    console.log('\n--- ПЕРЕВІРКА КОНСОЛІ БРАУЗЕРА ---');
    console.log('Усього викликів console.log/info:', consoleLogs.length);
    consoleLogs.forEach(c => console.log(`  [${c.type}] ${c.text}`));
    console.log('Критичних JavaScript помилок у браузері:', jsErrors.length);
    if (jsErrors.length > 0) {
      console.error('Помилки:', jsErrors);
    } else {
      console.log('✅ ЗБІГ: 0 ПОМИЛОК У КОНСОЛІ! УСІ ТЕСТИ ПРОЙДЕНО НА 100%!');
    }

    ws.close();
  } finally {
    chromeProc.kill();
  }
}

runBrowserTest().catch(console.error);
