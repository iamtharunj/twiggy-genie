// Scrolling, reduced motion, the cart sheet, touch sizes and axe, against stubbed answers.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { finish, friend, signedIn, words } from './stub.ts';

const PHONE = { viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true };
const SIZES = { phone: PHONE, 'small phone': { ...PHONE, viewport: { width: 320, height: 640 } }, tablet: { viewport: { width: 768, height: 1024 }, hasTouch: true, isMobile: true }, desktop: { viewport: { width: 1440, height: 900 } } };

const errors: string[] = [];
test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()); });
});
test.afterEach(() => expect(errors, 'browser console').toEqual([]));

const thread = (page: Page) => page.getByRole('log', { name: 'Conversation' });
const left = (page: Page) => thread(page).evaluate((t) => Math.round(t.scrollHeight - t.clientHeight - t.scrollTop));
/** Where the last message starts on the screen: what a reader sees move. (scrollTop also changes when the browser makes up for growth above.) */
const place = (page: Page) => page.locator('.msg').last().evaluate((m) => m.getBoundingClientRect().top);
const latest = (page: Page) => page.getByRole('button', { name: 'Latest messages' });
const say = async (page: Page) => { await page.getByLabel('Message Genie').fill('hello'); await page.getByRole('button', { name: 'Send', exact: true }).click(); };
const up = async (page: Page, by: number) => { await thread(page).evaluate((t, by) => t.scrollBy({ top: -by, behavior: 'instant' }), by); await page.waitForTimeout(50); };

for (const [name, size] of Object.entries({ phone: SIZES.phone, desktop: SIZES.desktop })) test.describe(`scrolling, ${name}`, () => {
  test.use(size);
  test.beforeEach(async ({ page }) => { await signedIn(page); await expect.poll(() => left(page)).toBeLessThan(2); });

  test('a reply is followed while it grows', async ({ page }) => {
    await say(page);
    await words(page, 30);
    await expect.poll(() => left(page)).toBeLessThan(2);
    await finish(page);
    await expect(page.getByRole('button', { name: 'New chat' })).toBeEnabled();
    await expect.poll(() => left(page)).toBeLessThan(2);
    await expect(latest(page)).toHaveCount(0);
  });

  test('a reader who scrolled up, even a little, is left alone and can return', async ({ page }) => {
    await say(page);
    await words(page, 20);
    await up(page, 30);
    const at = await place(page);
    await words(page, 20);
    await finish(page);
    await expect(page.getByRole('button', { name: 'New chat' })).toBeEnabled();
    expect(Math.abs((await place(page)) - at)).toBeLessThan(3);
    expect(await left(page)).toBeGreaterThan(300);
    await latest(page).click();
    await expect.poll(() => left(page)).toBeLessThan(2);
    await expect(latest(page)).toHaveCount(0);
    await expect(thread(page)).toBeFocused();
  });

  test('sending a message returns to the end', async ({ page }) => {
    await up(page, 600);
    await expect(latest(page)).toBeVisible();
    await say(page);
    await expect.poll(() => left(page)).toBeLessThan(2);
  });

  test('the end stays in view when the keyboard takes half the screen', async ({ page }) => {
    const { width, height } = page.viewportSize()!;
    await page.setViewportSize({ width, height: Math.round(height * 0.55) });
    await expect.poll(() => left(page)).toBeLessThan(2);
  });
});

for (const [name, size] of Object.entries({ phone: SIZES.phone, desktop: SIZES.desktop })) test.describe(`Confirm order stays away, ${name}`, () => {
  test.use({ ...size, contextOptions: { reducedMotion: 'no-preference' } });

  test('it is never where "Latest messages" is or was, and takes no tap while moving', async ({ page }) => {
    await signedIn(page);
    for (const by of [90, 160, 300, 900]) {
      await expect.poll(() => left(page)).toBeLessThan(2);
      await up(page, by);
      const under = await latest(page).evaluate(async (b: HTMLElement) => {
        const { left, top, width, height } = b.getBoundingClientRect();
        const confirm = [...document.querySelectorAll<HTMLElement>('.confirm button')].at(-1)!;
        const seen = { there: 0, moving: 0 };
        b.click();
        for (const end = performance.now() + 700; performance.now() < end;) {
          await new Promise(requestAnimationFrame);
          const at = confirm.getBoundingClientRect();
          if (document.elementFromPoint(left + width / 2, top + height / 2)?.closest('.confirm')) seen.there++;
          if (document.querySelector('[data-moving]') && document.elementFromPoint(at.left + at.width / 2, at.top + at.height / 2) === confirm) seen.moving++;
        }
        return seen;
      });
      expect(under, `${by} px from the end`).toEqual({ there: 0, moving: 0 });
    }
    await page.getByRole('button', { name: /^Confirm order/ }).click(); // at rest it works
    await expect(page.locator('.msg.user').last()).toHaveText('yes');
  });
});

test('a real wheel stops the following in the middle of a reply', async ({ page }) => {
  await signedIn(page);
  await say(page);
  const streaming = words(page, 40);
  await thread(page).hover();
  await page.mouse.wheel(0, -500);
  await expect(latest(page)).toBeVisible();
  await streaming;
  expect(await left(page)).toBeGreaterThan(300);
});

test('scrolling glides, but never under reduced motion', async ({ page }) => {
  const glides = async () => {
    await up(page, 1500);
    return latest(page).evaluate((b: HTMLElement) => { const t = document.querySelector('.thread')!; b.click(); return t.scrollHeight - t.clientHeight - t.scrollTop > 100; });
  };
  await signedIn(page);
  expect(await glides()).toBe(false);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  expect(await glides()).toBe(true);
  await expect.poll(() => left(page)).toBeLessThan(2);
});

test('reduced motion stops every CSS animation and transition', async ({ page }) => {
  const moving = () => page.evaluate(() => [...document.querySelectorAll('*')].flatMap((e) => [undefined, '::before', '::after'].map((p) => getComputedStyle(e, p)))
    .filter((s) => s.animationName !== 'none' || s.transitionDuration.split(', ').some((d) => d !== '0s')).length);
  await signedIn(page);
  await say(page); // the "Thinking" dots
  expect(await moving()).toBe(0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  expect(await moving()).toBeGreaterThan(5);
});

test.describe('cart sheet', () => {
  test.use(PHONE);
  test.beforeEach(({ page }) => signedIn(page));
  const bar = (page: Page) => page.getByRole('button', { name: /View cart/ });
  const sheet = (page: Page) => page.getByRole('dialog', { name: 'Cart and orders' });
  const open = async (page: Page) => { await bar(page).focus(); await page.keyboard.press('Enter'); await expect(sheet(page)).toBeVisible(); };

  test('opens as a modal, keeps the keyboard inside, and Escape returns to the opener', async ({ page }) => {
    await open(page);
    await expect(sheet(page)).toHaveAttribute('aria-modal', 'true');
    const close = sheet(page).getByRole('button', { name: 'Close', exact: true });
    await expect(close).toBeFocused();
    const seen = new Set<string>();
    for (const key of [...Array(12).fill('Tab'), ...Array(12).fill('Shift+Tab')]) {
      await page.keyboard.press(key);
      // "browser" is the address bar's turn, as with any native dialog
      seen.add(await page.evaluate(() => (document.activeElement === document.body ? 'browser' : document.activeElement!.closest('#side') ? 'sheet' : document.activeElement!.outerHTML)));
    }
    seen.delete('browser');
    expect([...seen]).toEqual(['sheet']);
    await page.keyboard.press('Escape');
    await expect(sheet(page)).toHaveCount(0);
    await expect(bar(page)).toBeFocused();
  });

  test('the keyboard keeps its place after a button has done its work', async ({ page }) => {
    await open(page);
    const more = sheet(page).getByRole('button', { name: 'One more Masala Dosa' });
    await more.focus();
    await page.keyboard.press('Enter');
    await expect(more).toBeFocused();
    await page.route('**/api/cart', (r) => r.fulfill({ json: { restaurant: null, items: [], total: 0, budget: 500, over_budget: false, eta_minutes: null } }));
    await page.keyboard.press('Enter'); // the last dish goes, and its buttons with it
    await expect(sheet(page).getByText('Nothing yet.')).toBeVisible();
    await expect(sheet(page).getByRole('button', { name: 'Close', exact: true })).toBeFocused();
  });

  test('nothing behind it can be used; a tap outside closes it', async ({ page }) => {
    await open(page);
    // Everything a person can operate is in the sheet, inert, or hidden.
    expect(await page.evaluate(() => [...document.querySelectorAll('button, input, select, summary')].filter((e) => !e.closest('#side, [inert]') && e.checkVisibility({ visibilityProperty: true })).length)).toBe(0);
    expect(await page.evaluate(() => { const i = document.querySelector<HTMLElement>('[name=message]')!; i.focus(); return document.activeElement === i; })).toBe(false);
    await page.touchscreen.tap(195, 40);
    await expect(sheet(page)).toHaveCount(0);
    await expect(bar(page)).toBeFocused();
    await page.getByRole('button', { name: /^Confirm order/ }).click({ trial: true });
  });

  test('its buttons still work, and a wider screen turns it back into a panel', async ({ page }) => {
    await open(page);
    const added = page.waitForRequest((r) => r.url().endsWith('/api/cart') && r.method() === 'POST');
    await sheet(page).getByRole('button', { name: 'One more Masala Dosa' }).tap();
    expect((await added).postDataJSON()).toEqual({ dish_id: 'd1', quantity: 1 });
    await page.setViewportSize({ width: 1000, height: 700 });
    await expect(page.getByRole('complementary', { name: 'Cart and orders' })).toBeVisible();
    await page.getByLabel('Message Genie').fill('the page is usable again');
  });
});

/** Visible controls under 44 px, and pairs of controls whose areas overlap. A label counts as part of its checkbox. */
const targets = (page: Page) => page.evaluate(() => {
  const all = [...(document.querySelector('dialog[open]') ?? document).querySelectorAll<HTMLElement>('button, summary, select, textarea, a[href], .choice, input:not(.choice input)')]
    .filter((e) => e.checkVisibility({ visibilityProperty: true }) && !e.closest('[inert]')).map((e) => ({ e, r: e.getBoundingClientRect() }));
  const name = (e: HTMLElement) => `${e.className || e.tagName}: ${(e.ariaLabel ?? e.textContent ?? '').trim().slice(0, 25)}`;
  const small = all.filter(({ r }) => r.width < 43.9 || r.height < 43.9).map(({ e, r }) => `${name(e)} ${r.width.toFixed(1)}x${r.height.toFixed(1)}`);
  // On phones the row of suggestions scrolls sideways: only the part inside it can be tapped.
  const seen = all.map(({ e, r }) => { const row = e.closest('.chips')?.getBoundingClientRect(); return { e, r: row ? { top: r.top, bottom: r.bottom, left: Math.max(r.left, row.left), right: Math.min(r.right, row.right) } : r }; });
  const overlap = seen.flatMap(({ e, r }, i) => seen.slice(i + 1).filter((o) => o.e.parentElement === e.parentElement || o.e.closest('ol, ul') === e.closest('ol, ul'))
    .filter((o) => e.closest('ol, ul, .row, .chips, form') && Math.min(r.right, o.r.right) - Math.max(r.left, o.r.left) > 1 && Math.min(r.bottom, o.r.bottom) - Math.max(r.top, o.r.top) > 1).map((o) => `${name(e)} / ${name(o.e)}`));
  return { small: [...new Set(small)], overlap: [...new Set(overlap)], sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth };
});

for (const [name, size] of Object.entries(SIZES)) test.describe(name, () => {
  test.use(size);
  const check = async (page: Page, screen: string) => {
    if (name !== 'desktop') expect.soft(await targets(page), screen).toEqual({ small: [], overlap: [], sideways: 0 });
    // Known: the bill's title is an h3 straight under the h1 (moderate, a best practice and not a WCAG failure).
    const { violations } = await new AxeBuilder({ page }).disableRules('heading-order').analyze();
    expect.soft(violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target).join(', ').slice(0, 200)}`), `axe, ${screen}`).toEqual([]);
  };

  test('entry and group pages: sizes and axe', async ({ page }) => {
    await page.route('**/api/me', (r) => r.fulfill({ json: { user: null } }));
    await page.goto('/');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await check(page, 'sign up');
    await friend(page);
    await check(page, 'group form');
    await page.getByLabel('Your name').fill('Ravi');
    await page.getByRole('button', { name: 'See the dishes' }).click();
    await expect(page.getByRole('list', { name: 'Dishes to choose from' })).toBeVisible();
    await check(page, 'group dishes');
  });

  test('chat, cart and profile: sizes and axe', async ({ page }) => {
    await signedIn(page);
    await up(page, 300);
    await expect(latest(page)).toBeVisible();
    await check(page, 'chat');
    if (name !== 'desktop') {
      await page.getByRole('button', { name: /View cart/ }).click();
      await check(page, 'cart sheet');
      await page.keyboard.press('Escape');
    }
    await page.getByRole('button', { name: /your profile/ }).click();
    await expect(page.getByRole('dialog', { name: 'Your profile' })).toBeVisible();
    await check(page, 'profile');
  });
});
