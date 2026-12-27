// The whole journey in a real browser: guest, search, dish, bill, a "yes" that is not one, order, delivery.
import { expect, test, type Page } from '@playwright/test';
import { sha256 } from '../src/lib/auth.ts';
import { db } from '../src/lib/db.ts';

let userId: string | undefined;

test.afterEach(async () => {
  if (!userId) return;
  await db().query('delete from orders where user_id=$1', [userId]);
  await db().query('delete from users where id=$1', [userId]);
  userId = undefined;
});

const orders = async () => (await db().query('select items, total from orders where user_id=$1', [userId])).rows;
const write = async (page: Page, text: string) => {
  await page.getByLabel('Message Genie').fill(text);
  await page.getByRole('button', { name: 'Send', exact: true }).click();
};

async function enterAsGuest(page: Page) {
  await page.route('**/api/weather', (r) => r.fulfill({ json: { weather: null } })); // the real one asks an outside service
  await page.goto('/');
  await page.getByRole('radio', { name: 'Vegetarian Veg', exact: true }).check();
  await page.getByRole('checkbox', { name: 'Peanut' }).check();
  await page.getByLabel('Budget per order').fill('1000');
  await page.getByRole('button', { name: 'Try it now' }).click();
  await expect(page.getByRole('heading', { name: /What shall we eat/ })).toBeVisible();

  const session = (await page.context().cookies()).find((c) => c.name === 'tw_session')!.value;
  userId = (await db().query('select user_id from tokens where hash=$1', [sha256(session)])).rows[0].user_id;
}

test('a guest orders a safe dish, and only a plain yes places it', async ({ page }) => {
  const send = (text: string) => write(page, text);
  const bill = page.getByRole('region', { name: /^Bill from/ }).last();
  const confirm = page.getByRole('button', { name: /^Confirm order/ });
  const cart = page.getByRole('complementary', { name: 'Cart and orders' });

  await enterAsGuest(page);
  await send('kuch spicy khilao 300 ke andar');
  const dishes = page.getByRole('list', { name: 'Dishes to choose from' }).getByRole('button');
  await expect(dishes).toHaveCount(3);
  await dishes.nth(1).click();
  await expect(confirm).toBeVisible();
  await expect(cart.getByLabel('Quantity 1')).toBeVisible();

  await send('yes but make it two');
  await expect(page.getByRole('button', { name: 'Send', exact: true })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'New chat' })).toBeEnabled(); // the reply is complete
  expect(await orders()).toHaveLength(0);

  await cart.getByRole('button', { name: /^One more/ }).click();
  await expect(cart.getByLabel('Quantity 2')).toBeVisible();
  await send('Show my bill');
  await expect(bill).toContainText('2 ×');
  await confirm.click();
  await expect(cart.getByText('Nothing yet.')).toBeVisible();

  const placed = await orders();
  expect(placed).toHaveLength(1);
  expect(placed[0].items).toHaveLength(1);
  expect(placed[0].items[0].quantity).toBe(2);
  await expect(bill).toContainText(`₹${placed[0].total}`);
  const dish = (await db().query('select veg_type, allergens, price from dishes where id=$1', [placed[0].items[0].dish_id])).rows[0];
  expect(dish.veg_type).toBe('veg');
  expect(dish.allergens).not.toContain('peanut');
  expect(placed[0].total).toBe(dish.price * 2);

  await send('yes'); // said again after a lost reply
  await expect(page.getByRole('button', { name: 'New chat' })).toBeEnabled();
  expect(await orders()).toHaveLength(1);

  await expect(cart.getByText('Past orders (1)')).toBeVisible({ timeout: 20_000 }); // the server pushes it to delivered
});

test.describe('on a phone, with normal motion', () => {
  test.use({ viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true, contextOptions: { reducedMotion: 'no-preference' } });

  test('a late tap where "Latest messages" was places no order', async ({ page }) => {
    await enterAsGuest(page);
    await write(page, 'kuch spicy khilao 300 ke andar');
    await page.getByRole('list', { name: 'Dishes to choose from' }).getByRole('button').first().tap();
    const confirm = page.getByRole('button', { name: /^Confirm order/ });
    await expect(confirm).toBeVisible();
    await expect(page.getByRole('button', { name: 'New chat' })).toBeEnabled();
    const scroll = (by: number) => page.getByRole('log').evaluate((t, by) => t.scrollBy({ top: by, behavior: 'instant' }), by);
    await expect.poll(() => page.getByRole('log').evaluate((t) => t.scrollHeight - t.clientHeight - t.scrollTop)).toBeLessThan(2); // the glide has ended

    const latest = page.getByRole('button', { name: 'Latest messages' });
    await scroll(-250);
    await expect(latest).toBeVisible();
    const box = (await latest.boundingBox())!;
    for (let i = 0; i < 80 && await latest.count(); i++) { await scroll(5); await page.waitForTimeout(30); }
    await expect(latest).toHaveCount(0);
    for (const pause of [0, 600]) { // at once, and after everything has come to rest
      await page.waitForTimeout(pause);
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    }
    await page.waitForTimeout(1500); // time for an order to be placed, if the tap had asked for one
    expect(await orders()).toHaveLength(0);
    await expect(confirm).toBeVisible();

    await confirm.tap();
    await expect.poll(async () => (await orders()).length).toBe(1);
  });
});
