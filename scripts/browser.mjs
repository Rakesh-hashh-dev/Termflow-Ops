import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { FLOWS } from '../src/data/workflows.js';

const server = await createServer({
  cacheDir: 'node_modules/.vite-browser',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false },
});
await server.listen();
const base = server.resolvedUrls.local[0];
const errors = [];
let browser;
try {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || 'chrome',
    args: ['--enable-unsafe-swiftshader'],
  });
  const p = await browser.newPage({ reducedMotion: 'reduce' });
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  p.on('pageerror', (e) => errors.push(e.message));
  p.setDefaultTimeout(10000);
  const go = async (path) => {
    await p.goto(base + path);
    await p.waitForFunction(
      () =>
        document.querySelector('canvas')?.width > 300 &&
        document.querySelector('.label')?.style.visibility === 'visible',
    );
  };
  const click = (selector) => p.locator(selector).click();
  const visible = (selector) => p.locator(selector).waitFor({ state: 'visible' });
  const check = async (width, height, path) => {
    await p.setViewportSize({ width, height });
    await go(path);
    await p.evaluate(() => document.fonts.ready);
    const bad = await p.evaluate(() => {
      const panel = document.querySelector('.panel').getBoundingClientRect();
      return [...document.querySelectorAll('.label.on,.label.trouble,.controls button')]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return (
            getComputedStyle(el).opacity !== '0' &&
            (r.left < 0 ||
              r.right > innerWidth + 1 ||
              r.bottom > innerHeight + 1 ||
              r.top < 0 ||
              (el.matches('.label') &&
                r.left < panel.right &&
                r.right > panel.left &&
                r.bottom > panel.top &&
                r.top < panel.bottom))
          );
        })
        .map((el) => el.textContent);
    });
    assert.deepEqual(bad, [], width + ' clipped controls ' + bad);
    console.log('Layout', width, height);
  };
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  await go('');
  await visible('.welcome');
  await click('.welcome');
  await p.waitForFunction(() => document.querySelector('.main')?.innerText === 'Pause');
  await click('.main');
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await check(320, 568, '?run=many-edits&step=4');
  await check(390, 844, '?run=feed-down&step=4');
  assert.equal(await p.locator('.clock').innerText(), '10:30');
  await check(768, 1024, '?flow=full-day&look=diwali&step=7');
  await check(844, 390, '?flow=break-it&off=post');
  await check(1366, 768, '?step=2');
  await click('.architecture');
  await click('.progressRow button:last-child');
  await visible('.pair');
  await click('.compare .close');
  await click('.label.on');
  await visible('.relations');
  await click('.card .close');
  await click('.viewToggle');
  await p.getByLabel('Quality').selectOption('Ultra');
  await p.locator('select[aria-label=Labels]').selectOption('All');
  await p.getByLabel('Orbit').fill('24');
  await p.getByText('Reset camera').click();
  await click('.shareToggle');
  await p.getByText('Present fullscreen').click();
  await visible('.presentation');
  await p.keyboard.press('ArrowRight');
  await p.getByText('Exit', { exact: true }).click();
  await visible('.controls');
  await click('.viewToggle');
  await p.getByText('Monsoon', { exact: true }).click();
  await p.keyboard.press('Escape');
  for (const flow of FLOWS.filter((f) => f.id !== 'tour')) {
    await p.selectOption('#workflow', flow.id);
    await p.waitForFunction((id) => document.querySelector('#workflow')?.value === id, flow.id);
    if (flow.id === 'one-student') await visible('.phoneView');
    await click('.steps ol li:last-child button');
    await visible('.outcome');
  }
  await click('nav .tour');
  await p.waitForFunction(() => document.querySelector('#workflow').value === 'tour');
  await p.keyboard.press('/');
  await p.fill('.guide input', 'dispatch');
  await p.locator('.guide input').press('Enter');
  await visible('.card');
  assert.equal(await p.locator('.card h2').innerText(), 'Post office');
  await click('.card .close');
  await click('.exploreToggle');
  await p.getByText('Failure challenges', { exact: true }).click();
  await p.locator('.answers button').nth(2).click();
  await visible('.practice [role=status]');
  await p.getByText('Inspect on campus').click();
  await p.waitForFunction(() => location.search.includes('off=post'));
  await go('?flow=health-check&run=outage&step=3&xray=1&labels=All&orbit=18&vs=retry');
  await visible('.pair');
  assert.equal(await p.locator('.compare select').inputValue(), 'retry');
  await p.waitForTimeout(300);
  assert.ok(p.url().includes('orbit=18'));
  await click('.shareToggle');
  const report = p.waitForEvent('download');
  await p.getByText('Export run report').click();
  assert.equal((await report).suggestedFilename(), 'termflow-health-check-outage.md');
  const popup = p.waitForEvent('popup');
  await p.getByText('Open presenter window').click();
  const remote = await popup;
  remote.setDefaultTimeout(5000);
  await remote.getByText('Next', { exact: true }).click();
  await p.waitForFunction(() => document.querySelector('.presentation strong')?.textContent.includes('4 / 6'));
  await p.keyboard.press('End');
  await p.waitForFunction(() => document.querySelector('.presentation strong')?.textContent.includes('6 / 6'));
  await remote.getByText('End presentation').click();
  await visible('.controls');
  await p.clock.install();
  await go('monitor.html?sample=late');
  await visible('.jobs li:first-child .history i');
  await p.clock.fastForward(61000);
  await visible('.steps label select');
  await p.locator('.steps label select').selectOption({ index: 1 });
  await p.waitForFunction(() => document.querySelector('.summary h2').textContent.includes('Replay'));
  await p.locator('.steps label select').selectOption({ index: 0 });
  await click('.filters button:first-child');
  assert.equal(await p.locator('.jobs li').count(), 1);
  await click('nav button');
  await visible('.wall-now');
  await click('.wall-foot button');
  await visible('.jobs');
  await p.addInitScript(() => (HTMLCanvasElement.prototype.getContext = () => null));
  await p.goto(base + '?step=3');
  await visible('.no-scene');
  assert.equal(await p.locator('.now time').innerText(), '10:11');
  assert.deepEqual(errors, []);
  console.log('Browser checks passed');
} finally {
  await browser?.close();
  await server.close();
}
