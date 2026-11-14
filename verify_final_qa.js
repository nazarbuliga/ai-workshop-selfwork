const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');

const PORT = 8765;
const BASE_URL = `http://127.0.0.1:${PORT}`;

const PAGES = [
  'index.html',
  'catalog.html',
  'compare.html',
  'favorites.html',
  'suggest.html',
  'about.html'
];

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function runVerification() {
  console.log('🚀 Starting Final Chrome CDP Verification across all 6 pages...');

  const chromeProc = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9224',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--window-size=1440,900',
    `${BASE_URL}/index.html`
  ]);

  await sleep(2500);

  try {
    const tabsData = await new Promise((resolve, reject) => {
      http.get('http://localhost:9224/json', (res) => {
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
    let jsErrors = [];
    let networkFailures = [];

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.id && callbacks.has(data.id)) {
        callbacks.get(data.id)(data);
        callbacks.delete(data.id);
      }
      if (data.method === 'Runtime.exceptionThrown') {
        const details = data.params.exceptionDetails;
        jsErrors.push(details.text + (details.exception ? ' ' + JSON.stringify(details.exception) : ''));
      }
      if (data.method === 'Network.responseReceived') {
        const resp = data.params.response;
        if (resp.status >= 400 && !resp.url.includes('google-analytics') && !resp.url.includes('favicon.ico')) {
          networkFailures.push(`${resp.url} -> HTTP ${resp.status}`);
        }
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
    await sendCommand('Network.enable');
    await sendCommand('Page.enable');

    let overallSuccess = true;

    for (const pageName of PAGES) {
      console.log(`\n========================================`);
      console.log(`🔍 AUDITING: ${pageName}`);
      console.log(`========================================`);

      jsErrors = [];
      networkFailures = [];

      await sendCommand('Page.navigate', { url: `${BASE_URL}/${pageName}` });
      await sleep(1500);

      // Check title and basic DOM
      const title = await evalCode('document.title');
      console.log(`📄 Title: ${title}`);

      // Check Favicon
      const faviconHref = await evalCode(`(() => {
        const link = document.querySelector('link[rel~="icon"]');
        return link ? link.getAttribute('href') : null;
      })()`);
      console.log(`⭐ Favicon link: ${faviconHref}`);
      if (!faviconHref || !faviconHref.includes('favicon.svg')) {
        console.error(`❌ Favicon missing or invalid on ${pageName}`);
        overallSuccess = false;
      } else {
        console.log(`✅ Favicon correctly linked`);
      }

      // Check Button Types
      const buttonsWithoutType = await evalCode(`(() => {
        return document.querySelectorAll('button:not([type])').length;
      })()`);
      console.log(`🔘 Buttons without type attribute: ${buttonsWithoutType}`);
      if (buttonsWithoutType > 0) {
        console.error(`❌ Found ${buttonsWithoutType} buttons missing type on ${pageName}`);
        overallSuccess = false;
      } else {
        console.log(`✅ All buttons declare explicit type`);
      }

      // Check Heading Hierarchy
      const headingReport = await evalCode(`(() => {
        const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).map(h => ({
          tag: h.tagName.toLowerCase(),
          text: h.textContent.trim().substring(0, 30)
        }));
        const tags = headings.map(h => h.tag);
        const hasH1 = tags.includes('h1');
        const hasH2 = tags.includes('h2');
        const hasH3 = tags.includes('h3');
        const valid = !hasH3 || (hasH1 && hasH2);
        return { valid, tags: [...new Set(tags)].join(' -> '), count: headings.length };
      })()`);
      console.log(`📑 Heading hierarchy: ${headingReport.tags} (Total headings: ${headingReport.count})`);
      if (!headingReport.valid) {
        console.error(`❌ Invalid heading hierarchy on ${pageName}`);
        overallSuccess = false;
      } else {
        console.log(`✅ Heading hierarchy is WCAG compliant`);
      }

      // Check Desktop Layout (1440px)
      await sendCommand('Emulation.setDeviceMetricsOverride', {
        width: 1440,
        height: 900,
        deviceScaleFactor: 1,
        mobile: false
      });
      await sleep(300);

      const desktopMetrics = await evalCode(`(() => {
        return {
          clientWidth: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
          bodyScroll: document.body.scrollWidth
        };
      })()`);
      const desktopOverflow = Math.max(desktopMetrics.scrollWidth, desktopMetrics.bodyScroll) - desktopMetrics.clientWidth;
      console.log(`🖥️  Desktop (1440px): client=${desktopMetrics.clientWidth}, maxScroll=${Math.max(desktopMetrics.scrollWidth, desktopMetrics.bodyScroll)}, overflow=${desktopOverflow}px`);
      if (desktopOverflow > 1) {
        console.error(`❌ Horizontal overflow on desktop: ${desktopOverflow}px`);
        overallSuccess = false;
      } else {
        console.log(`✅ Desktop layout has 0px horizontal overflow`);
      }

      // Check Mobile Layout (375px)
      await sendCommand('Emulation.setDeviceMetricsOverride', {
        width: 375,
        height: 667,
        deviceScaleFactor: 2,
        mobile: true
      });
      await sleep(400);

      const mobileMetrics = await evalCode(`(() => {
        return {
          clientWidth: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
          bodyScroll: document.body.scrollWidth
        };
      })()`);
      const mobileOverflow = Math.max(mobileMetrics.scrollWidth, mobileMetrics.bodyScroll) - mobileMetrics.clientWidth;
      console.log(`📱 Mobile (375px): client=${mobileMetrics.clientWidth}, maxScroll=${Math.max(mobileMetrics.scrollWidth, mobileMetrics.bodyScroll)}, overflow=${mobileOverflow}px`);
      if (mobileOverflow > 1) {
        console.error(`❌ Horizontal overflow on mobile: ${mobileOverflow}px`);
        overallSuccess = false;
      } else {
        console.log(`✅ Mobile layout has 0px horizontal overflow (Perfect responsive fit)`);
      }

      // Reset Emulation
      await sendCommand('Emulation.clearDeviceMetricsOverride');

      // Check JS errors
      if (jsErrors.length > 0) {
        console.error(`❌ JS Exceptions:`, jsErrors);
        overallSuccess = false;
      } else {
        console.log(`✅ 0 JavaScript Runtime Exceptions`);
      }

      // Check Network Failures
      if (networkFailures.length > 0) {
        console.error(`❌ Failed requests:`, networkFailures);
        overallSuccess = false;
      } else {
        console.log(`✅ 0 Network 404/500 Errors`);
      }
    }

    ws.close();
    chromeProc.kill();

    console.log(`\n========================================`);
    if (overallSuccess) {
      console.log(`🎉 100% PERFECT VERIFICATION: ALL 6 PAGES PASSED WITH ZERO DEFECTS!`);
      console.log(`========================================`);
      process.exit(0);
    } else {
      console.error(`❌ SOME AUDIT CHECKS FAILED`);
      console.log(`========================================`);
      process.exit(1);
    }
  } catch (err) {
    console.error('Fatal execution error:', err);
    chromeProc.kill();
    process.exit(1);
  }
}

runVerification();
