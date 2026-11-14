const http = require('http');
const { spawn } = require('child_process');

async function findOverflow() {
  const chromeProc = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9225',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--window-size=375,667',
    'http://127.0.0.1:8765/index.html'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const tabsData = await new Promise((resolve, reject) => {
      http.get('http://localhost:9225/json', (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve(JSON.parse(data)));
      }).on('error', reject);
    });

    const pageTab = tabsData.find(t => t.url.includes('8765'));
    const ws = new WebSocket(pageTab.webSocketDebuggerUrl);
    let msgId = 1;
    const callbacks = new Map();

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.id && callbacks.has(data.id)) {
        callbacks.get(data.id)(data);
        callbacks.delete(data.id);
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

    await sendCommand('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 667,
      deviceScaleFactor: 2,
      mobile: true
    });
    await new Promise(r => setTimeout(r, 500));

    const overflowingElements = await evalCode(`(() => {
      const docW = document.documentElement.clientWidth;
      const elements = Array.from(document.querySelectorAll('*'));
      const bad = [];
      for (const el of elements) {
        const rect = el.getBoundingClientRect();
        if (rect.right > docW + 1 || el.scrollWidth > docW + 1) {
          bad.push({
            tag: el.tagName,
            id: el.id,
            className: el.className ? (typeof el.className === 'string' ? el.className.substring(0, 50) : '') : '',
            right: Math.round(rect.right),
            width: Math.round(rect.width),
            scrollW: el.scrollWidth
          });
        }
      }
      return bad.slice(0, 15);
    })()`);

    console.log('Overflowing elements on 375px:');
    console.log(JSON.stringify(overflowingElements, null, 2));

    ws.close();
    chromeProc.kill();
  } catch (err) {
    console.error(err);
    chromeProc.kill();
  }
}

findOverflow();
