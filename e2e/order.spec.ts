// The whole journey in a real browser: guest, search, dish, bill, a "yes" that is not one, order, delivery.
import { expect, test } from '@playwright/test';
import { sha256 } from '../src/lib/auth.ts';
import { db } from '../src/lib/db.ts';

let userId: string | undefined;

test.afterEach(async () => {
  if (!userId) return;
  await db().query('delete from orders where user_id=$1', [userId]);
  await db().query('delete from users where id=$1', [userId]);
  userId = undefined;
});

test('a guest orders a safe dish, and only a plain yes places it', async ({ page, context }) => {
  await page.route('**/api/weather', (r) => r.fulfill({ json: { weather: null } })); // the real one asks an outside service
  const orders = async () => (await db().query('select items, total from orders where user_id=$1', [userId])).rows;
  const send = async (text: string) => {
    await page.getByLabel('Message Genie').fill(text);
    await page.getByRole('button', { name: 'Send', exact: true }).click();
  };
  const bill = page.getByRole('region', { name: /^Bill from/ }).last();
  const confirm = page.getByRole('button', { name: /^Confirm order/ });
  const cart = page.getByRole('complementary', { name: 'Cart and orders' });

  await page.goto('/');
  await page.getByRole('radio', { name: 'Vegetarian Veg', exact: true }).check();
  await page.getByRole('checkbox', { name: 'Peanut' }).check();
  await page.getByLabel('Budget per order').fill('1000');
  await page.getByRole('button', { name: 'Try it now' }).click();
  await expect(page.getByRole('heading', { name: /What shall we eat/ })).toBeVisible();

  const session = (await context.cookies()).find((c) => c.name === 'tw_session')!.value;
  userId = (await db().query('select user_id from tokens where hash=$1', [sha256(session)])).rows[0].user_id;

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
