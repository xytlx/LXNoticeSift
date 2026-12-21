const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');

async function session(extension, run) {
  const qa = path.resolve('.qa');
  fs.mkdirSync(qa,{recursive:true});
  const dir = fs.mkdtempSync(path.join(qa,'browser-'));
  process.env.TEMP = process.env.TMP = process.env.TMPDIR = qa;
  const args = ['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND'];
  if (extension) args.push('--disable-extensions-except='+extension,'--load-extension='+extension);
  const context = await chromium.launchPersistentContext(dir,{
    headless:true, channel:process.env.XYTLXNOTICESIFT_BROWSER || 'msedge',
    args, offline:true, serviceWorkers:'block', locale:'zh-CN',
    viewport:{width:1280,height:860}
  });
  try {
    const errors = [], unexpected = [];
    const fixture = fs.readFileSync(path.join(__dirname,'inbox.html'),'utf8');
    await context.route('**/*', async route => {
      const req = route.request();
      if (extension && req.resourceType()==='document' && req.method()==='GET' &&
          /^https:\/\/github\.com\/(notifications(?:\?page=2)?|explore)$/.test(req.url()))
        return await route.fulfill({contentType:'text/html; charset=utf-8',body:fixture});
      if (req.url().startsWith('file:')) return await route.continue();
      unexpected.push(req.url().split('?')[0]);
      await route.abort();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(4500);
    page.on('pageerror', e=>errors.push(e.message));
    page.on('console', msg=>{ if(msg.type()==='error') errors.push(msg.text()); });
    console.log(await page.evaluate(()=>navigator.userAgent), 'Playwright',require('playwright/package.json').version);
    await run(page);
    assert.deepEqual(errors,[]);
    assert.deepEqual(unexpected,[]);
    console.log('PASS no page errors or unexpected requests');
  } finally {
    await context.close();
    fs.rmSync(dir,{recursive:true,force:true,maxRetries:3});
  }
}

async function rows(page, expected) {
  const read = () => page.locator('.notifications-list-item:visible').evaluateAll(els=>els.map(el=>el.id).join(''));
  for(let tries=0;tries<35;tries++){
    if(await read()===expected) return;
    await page.waitForTimeout(60);
  }
  assert.equal(await read(),expected);
}

module.exports = {session, rows, pathToFileURL};
