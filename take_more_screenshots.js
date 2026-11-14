const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');

async function capture() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9226',
    '--disable-gpu',
    '--no-first-run',
    '--window-size=1440,950',
    'http://localhost:8765/index.html'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const tabs = await new Promise((res, rej) => {
      http.get('http://localhost:9226/json', r => {
        let d = ''; r.on('data', c => d += c); r.on('end', () => res(JSON.parse(d)));
      }).on('error', rej);
    });
    const tab = tabs.find(t => t.url.includes('8765'));
    const ws = new WebSocket(tab.webSocketDebuggerUrl);

    let id = 1;
    const callbacks = new Map();
    ws.onmessage = e => {
      const msg = JSON.parse(e.data);
      if (callbacks.has(msg.id)) {
        callbacks.get(msg.id)(msg);
        callbacks.delete(msg.id);
      }
    };
    await new Promise(r => ws.onopen = r);

    function send(method, params = {}) {
      return new Promise(r => {
        const msgId = id++;
        callbacks.set(msgId, r);
        ws.send(JSON.stringify({ id: msgId, method, params }));
      });
    }

    async function evalCode(expr) {
      const res = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
      return res.result ? res.result.result ? res.result.result.value : null : null;
    }

    async function takeScreenshot(name) {
      const res = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync('d:/для назара/ai-workshop-selfwork/' + name, Buffer.from(res.result.data, 'base64'));
      console.log('Saved:', name);
    }

    // 1. Wizard on index.html: fill steps
    await evalCode(`
      const r1 = document.querySelector('input[name="wizardType"][value="code"]');
      if (r1) { r1.checked = true; r1.dispatchEvent(new Event('change')); }
      AIWorkshopWizard.nextStep();
      const r2 = document.querySelector('input[name="wizardTask"][value="work"]');
      if (r2) { r2.checked = true; r2.dispatchEvent(new Event('change')); }
      AIWorkshopWizard.nextStep();
      const r3 = document.querySelector('input[name="wizardBudget"][value="low"]');
      if (r3) { r3.checked = true; r3.dispatchEvent(new Event('change')); }
      AIWorkshopWizard.nextStep();
      const wiz = document.getElementById('wizard-container');
      if (wiz) wiz.scrollIntoView({ behavior: 'instant', block: 'center' });
    `);
    await new Promise(r => setTimeout(r, 800));
    await takeScreenshot('eval_screenshot_wizard_step4.png');

    // 2. Open modal on ChatGPT
    await evalCode(`
      AIWorkshopModal.open('chatgpt');
    `);
    await new Promise(r => setTimeout(r, 800));
    await takeScreenshot('eval_screenshot_modal_details.png');

    // 3. Navigate to compare
    await send('Page.navigate', { url: 'http://localhost:8765/compare.html' });
    await new Promise(r => setTimeout(r, 1200));
    await evalCode(`
      localStorage.setItem('ai_workshop_compare', JSON.stringify(['chatgpt', 'claude', 'cursor']));
      location.reload();
    `);
    await new Promise(r => setTimeout(r, 1200));
    await takeScreenshot('eval_screenshot_compare_filled.png');

    // 4. Navigate to catalog with search query
    await send('Page.navigate', { url: 'http://localhost:8765/catalog.html' });
    await new Promise(r => setTimeout(r, 1200));
    await evalCode(`
      const searchInput = document.getElementById('catalog-search');
      if (searchInput) {
        searchInput.value = 'код';
        searchInput.dispatchEvent(new Event('input'));
      }
    `);
    await new Promise(r => setTimeout(r, 800));
    await takeScreenshot('eval_screenshot_catalog_search.png');

    ws.close();
  } finally {
    chrome.kill();
  }
}
capture().catch(console.error);
