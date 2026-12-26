const {session,rows,pathToFileURL} = require('./browser.cjs');
const path = require('node:path');
const assert = require('node:assert/strict');
const fs = require('node:fs');

session(null, async page=>{
  const file = path.resolve(process.argv[2] || 'LXNoticeSift.html');
  if (fs.existsSync(file)) await page.goto(pathToFileURL(file).href);
  const button = label => page.getByRole('button',{name:new RegExp('^'+label)});
  const click = label => button(label).click();
  assert.equal(await page.locator('html').getAttribute('lang'),'en');
  await page.click('#zh');
  const checkbox = page.getByRole('checkbox',{name:/保留未知/});
  const status = page.getByRole('status');
  const fit = async () => assert.equal(await page.evaluate(() => {
    const all = [document.documentElement,...document.querySelectorAll('dialog[open]')];
    return all.every(el=>el.scrollWidth<=el.clientWidth+1);
  }),true,'unexpected horizontal scroll');
  assert.equal(await button('专注模式').count(),1,'standalone file needs an offline filter');
  await rows(page,'abcdefgh');
  await page.screenshot({path:'.qa/demo.png',fullPage:true,caret:'initial',animations:'disabled'});
  await button('专注模式').focus();
  await page.keyboard.press('Enter');
  await rows(page,'acdfh');
  assert.match(await status.innerText(),/未知 1/);
  await checkbox.uncheck();
  await rows(page,'acfh');
  await click('已合并');
  await rows(page,'bg');
  await click('撤销');
  await rows(page,'acfh');
  await click('模拟新通知');
  await rows(page,'iacfh');
  await click('恢复全部');
  await rows(page,'ijabcdefgh');
  await page.locator('#c summary').click();
  assert.equal(await page.locator('#c details').evaluate(el=>el.open),true);
  await click('下一页');
  await rows(page,'klm');
  await click('已合并');
  await rows(page,'');
  assert.match(await status.innerText(),/恢复全部/);
  await click('恢复全部');
  await rows(page,'klm');
  await click('上一页');
  await rows(page,'ijabcdefgh');
  await click('重置示例');
  await rows(page,'abcdefgh');
  console.log('PASS file URL, keyboard focus mode, unknown toggle, undo, append, explanation, pagination, empty and reset');
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const [width,height,font] of [[1440,900,100],[1024,768,100],[768,1024,100],[1060,640,100],[940,760,100],[1140,820,200]]) {
    await page.setViewportSize({width,height});
    await page.evaluate(size=>document.documentElement.style.fontSize=size+'%',font);
    await fit();
    if (width===940 && font===100) await page.screenshot({path:'.qa/compact.png',fullPage:true});
    await click('安装扩展');
    const dialog = page.getByRole('dialog');
    assert.equal(await dialog.isVisible(),true);
    assert.match(await dialog.innerText(),/manifest.json/);
    await fit();
    if (width===1024) {
      await page.screenshot({path:'.qa/guide.png'});
      assert.ok(await dialog.evaluate(el=>el.scrollHeight<=el.clientHeight),'guide fits laptop screen');
    }
    await page.keyboard.press('Escape');
    assert.equal(await dialog.isVisible(),false);
    await click('已关闭');
    await rows(page,'de');
    await click('恢复全部');
    await fit();
  }
  console.log('PASS installation help, Escape, reduced motion and widths 768–1440 incl. 200% root font');
}).catch(e=>{console.error(e);process.exitCode=1});
