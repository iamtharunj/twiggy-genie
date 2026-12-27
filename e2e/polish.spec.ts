// What moves, what loads, and how it fits: message entrances, skeletons, cart feedback, and every screen size we support.
import { expect, test, type Page } from '@playwright/test';
import { finish, friend, signedIn, targets } from './stub.ts';

const errors: string[] = [];
test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()); }); });
test.afterEach(() => expect(errors, 'browser console').toEqual([]));

/** Counts CSS animations by the element they start on. */
const watch = (page: Page) => page.addInitScript(() => {
  (window as any).began = [];
  addEventListener('animationstart', (e) => { const t = e.target as HTMLElement; (window as any).began.push(`${e.animationName} ${t.closest('.msg') ? 'msg' : ''} ${t.className || t.tagName}`); }, true);
});
const began = (page: Page, what: RegExp) => page.evaluate((s) => (window as any).began.filter((b: string) => new RegExp(s).test(b)).length, what.source);
const cart = (quantity: number) => ({ group: null, restaurant: { id: 'r1', name: 'Test Kitchen' }, items: [{ dish_id: 'd1', name: 'Masala Dosa', price: 120, quantity, line_total: 120 * quantity, veg_type: 'veg', allergens: [] }], total: 120 * quantity, budget: 500, over_budget: false, eta_minutes: 30 });

for (const motion of ['no-preference', 'reduce'] as const) test.describe(`motion: ${motion}`, () => {
  test.use({ contextOptions: { reducedMotion: motion } });
  const on = motion === 'no-preference';

  test('only new messages move in, once, however often the reply grows', async ({ page }) => {
    await watch(page);
    await signedIn(page);
    await page.waitForTimeout(400);
    expect(await began(page, /^(rise|appear) msg/), 'old messages').toBe(0);
    await page.getByLabel('Message Genie').fill('hello');
    await page.getByRole('button', { name: 'Send', exact: true }).click();
    const last = page.locator('.msg.genie').last();
    for (let i = 0; i < 10; i++) await page.evaluate((i) => (window as any).reply({ type: 'text', delta: `line ${i}\n\n` }), i);
    await expect(last).toContainText('line 9');
    await finish(page);
    await expect(page.getByRole('button', { name: 'New chat' })).toBeEnabled();
    await page.waitForTimeout(500);
    expect(await began(page, /^rise msg msg (user|genie)/)).toBe(on ? 2 : 0);
    await expect(last).toHaveCSS('opacity', '1');
  });

  test('a changed quantity hops, an unchanged one does not', async ({ page }) => {
    let quantity = 2;
    await watch(page);
    await signedIn(page);
    await page.route('**/api/cart', (r) => { if (r.request().method() === 'POST') quantity++; return r.fulfill({ json: cart(quantity) }); });
    const panel = page.getByRole('complementary', { name: 'Cart and orders' });
    expect(await began(page, /^tick/)).toBe(0);
    await panel.getByRole('button', { name: 'One more Masala Dosa' }).click();
    await expect(panel.getByLabel('Quantity 3')).toBeVisible();
    await expect(panel.locator('.total')).toContainText('₹360');
    await page.waitForTimeout(100);
    expect(await began(page, /^tick/)).toBe(on ? 3 : 0); // quantity, line and total
  });

  test('the sheet slides and its backdrop fades, and it is gone at the end', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 700 });
    await signedIn(page);
    const look = () => page.evaluate(() => { const s = document.querySelector('.scrim')!; const p = document.querySelector('#side')!.getBoundingClientRect(); return { dim: +getComputedStyle(s).opacity, top: Math.round(p.top) }; });
    const bar = page.getByRole('button', { name: /View cart/ });
    await bar.click();
    const early = await look();
    await expect.poll(async () => (await look()).dim).toBe(1);
    await expect.poll(async () => (await look()).top).toBeLessThan(250);
    if (!on) expect(early.dim).toBe(1);
    await page.keyboard.press('Escape');
    await expect(bar).toBeFocused();
    await expect(page.locator('.scrim')).toBeHidden();
    await expect(page.locator('#side')).toBeHidden();
  });
});

test('placeholders show while chat and cart load, then leave; an error replaces them', async ({ page }) => {
  let go = () => {};
  const held = new Promise<void>((r) => { go = r; });
  await page.route('**/api/**', async (r) => {
    const path = new URL(r.request().url()).pathname.slice(5);
    if (path === 'me') return r.fulfill({ json: { user: { name: 'Asha', email: null, diet: 'veg', allergens: [], city: 'Bengaluru', address: null, lat: null, lng: null, budget: 500 } } });
    await held;
    return r.fulfill({ json: path === 'cart' ? cart(2) : path === 'orders' ? { orders: [] } : path === 'chat' ? { messages: [{ id: 1, role: 'user', content: 'hello', meta: {} }] } : {} });
  });
  await page.goto('/');
  for (const words of ['Loading your chat', 'Loading cart']) await expect(page.getByRole('status').filter({ hasText: words })).toBeVisible();
  await expect(page.locator('.skeleton')).toHaveCount(2);
  for (const s of await page.locator('.skeleton').all()) { await expect(s).toBeVisible(); await expect(s).toHaveAttribute('aria-hidden', 'true'); }
  go();
  await expect(page.locator('.msg.user')).toHaveText('hello');
  await expect(page.locator('.skeleton')).toHaveCount(0);
});

test('a failed load shows its error and no placeholder', async ({ page }) => {
  await page.route('**/api/**', (r) => { const me = r.request().url().endsWith('/me'); return r.fulfill({ json: me ? { user: { name: 'Asha', email: null, diet: 'veg', allergens: [], city: 'Bengaluru', address: null, lat: null, lng: null, budget: 500 } } : { oops: true } }); });
  await page.addInitScript(() => { const real = window.fetch; window.fetch = (u, i) => (/chat|cart|orders|weather/.test(String(u)) ? Promise.reject(new TypeError('offline')) : real(u, i)); });
  await page.goto('/');
  await expect(page.getByRole('alert').filter({ hasText: /./ })).toHaveCount(2); // Next keeps an empty one of its own
  await expect(page.locator('.skeleton')).toHaveCount(0);
});

for (const [name, width] of [['phone', 390], ['desktop', 1440]] as const) test(`the cart says loading, failed or empty only when it is, ${name}`, async ({ page }) => {
  await page.setViewportSize({ width, height: 844 });
  await signedIn(page);
  let go = () => {};
  const held = new Promise<void>((r) => { go = r; });
  let up = false;
  await page.route('**/api/cart', async (r) => { await held; return up ? r.fulfill({ json: { ...cart(0), restaurant: null, items: [] } }) : r.abort(); });
  await page.reload();
  const bar = page.locator('.cartbar');
  const panel = page.locator('#side');
  const says = async (inBar: string, inPanel: string) => {
    if (name === 'phone') await expect(bar).toHaveText(`${inBar}View cart`);
    await expect(panel.locator('.card').first()).toHaveText(`Your cart${inPanel}`);
  };
  await says('Loading cart…', 'Loading cart'); // the panel's dots are drawn by CSS
  go();
  await says('Could not load your cart', 'Your cart did not load.');
  if (name === 'phone') await bar.click();
  await expect(panel.getByRole('alert')).toBeVisible();
  up = true;
  await panel.getByRole('button', { name: 'Retry' }).click();
  await says('Your cart is empty', 'Nothing yet. Ask Genie for a dish and it shows up here.');
  await expect(panel.getByRole('alert')).toHaveCount(0);
  errors.splice(0, errors.length, ...errors.filter((e) => !e.includes('net::ERR_FAILED'))); // the browser's own note about the request this test breaks
});

test('a laptop zoomed to 400% keeps its cart and profile buttons', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 200 });
  await signedIn(page);
  await expect(page.locator('.cartbar')).toBeVisible();
  await expect(page.locator('.who')).toBeVisible();
});

// width, height, and the least height the conversation must keep
const SIZES = { phone: [[320, 568, 300], [360, 640, 380], [375, 667, 400], [390, 844, 580], [412, 915, 650], [430, 932, 660]], 'phone on its side': [[568, 320, 130], [667, 375, 180], [844, 390, 200], [932, 430, 220]],
  'keyboard up': [[320, 300, 160], [390, 420, 170], [844, 190, 50]], tablet: [[768, 1024, 700], [820, 1180, 900], [1024, 768, 500]], desktop: [[1280, 720, 500], [1440, 900, 650], [1600, 900, 650], [1920, 1080, 850], [2560, 1440, 1150]] };
for (const [kind, sizes] of Object.entries(SIZES)) for (const [width, height, least] of sizes) test.describe(`${kind} ${width}x${height}`, () => {
  const touch = kind !== 'desktop';
  test.use({ viewport: { width, height }, hasTouch: touch, isMobile: touch });

  test('everything fits', async ({ page }) => {
    const fits = async (screen: string) => {
      const { small, overlap, sideways } = await targets(page);
      expect.soft({ small: touch ? small : [], overlap, sideways }, screen).toEqual({ small: [], overlap: [], sideways: 0 });
      expect.soft(await page.evaluate(() => [...document.querySelectorAll('.thread, .composer, .top, .side, .card, .dishes button, .bill, .say')].filter((e) => e.checkVisibility() && e.scrollWidth > e.clientWidth + 1).map((e) => e.className)), `${screen}: cut off`).toEqual([]);
    };
    await signedIn(page);
    await fits('chat');
    const box = async (s: string) => (await page.locator(s).last().boundingBox())!;
    const [form, thread, say] = [await box('.composer form'), await box('.thread'), await box('.say')];
    expect.soft(form.y + form.height, 'message box is on screen').toBeLessThanOrEqual(height);
    expect.soft(thread.height, 'conversation height').toBeGreaterThanOrEqual(least);
    expect.soft(say.width, 'readable line').toBeLessThanOrEqual(640);
    const bar = page.locator('.cartbar');
    if (await bar.isVisible()) {
      const [a, b] = [await box('.cartbar'), await box('.who')];
      expect.soft(a.x >= b.x + b.width || a.y >= b.y + b.height, 'cart bar and profile apart').toBe(true);
      await bar.click();
      await fits('cart sheet');
      await page.locator('#side').evaluate((s) => { s.scrollTop = s.scrollHeight; });
      await expect.soft(page.locator('.side .close')).toBeInViewport({ ratio: 0.6 });
      await page.locator('.side .close').click();
      await expect(bar).toBeFocused();
    }
    if (kind === 'keyboard up') return;
    await friend(page);
    await fits('group form');
    await page.getByLabel('Your name').fill('Ravi');
    await page.getByRole('button', { name: 'See the dishes' }).click();
    await fits('group dishes');
    await page.unrouteAll();
    await page.route('**/api/me', (r) => r.fulfill({ json: { user: null } }));
    await page.goto('/');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await fits('entry');
  });
});
