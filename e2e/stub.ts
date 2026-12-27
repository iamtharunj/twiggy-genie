// A signed-in user with a long chat, answered in the browser: no database, and a reply that arrives when the test says so.
import type { Page } from '@playwright/test';

const item = { dish_id: 'd1', name: 'Masala Dosa', price: 120, quantity: 2, line_total: 240, veg_type: 'veg', allergens: ['dairy'] };
const cart = { group: null, restaurant: { id: 'r1', name: 'Test Kitchen' }, items: [item], total: 240, budget: 500, over_budget: false, eta_minutes: 30 };
const offer = ['Masala Dosa', 'Paneer Tikka', 'Idli'].map((dish, i) => ({ id: `d${i}`, dish, restaurant: 'Test Kitchen', price: 120, veg_type: 'veg', spice: 3, rating: 4.2, minutes: 30, allergens: ['dairy'] }));
const past = { order_id: 'o1', status: 'DELIVERED', restaurant: 'Test Kitchen', items: [item], total: 240, eta_minutes: 30, placed_at: '2026-12-01T10:00:00Z' };
const step = (name: string, result: object) => ({ name, args: {}, ok: true, result, ms: 100 });
const messages = [
  ...Array.from({ length: 6 }, (_, i) => [
    { id: i * 2 + 1, role: 'user', content: `dosa ${i}`, meta: {} },
    { id: i * 2 + 2, role: 'assistant', content: 'Here are some dishes.', meta: { offer, tools: [step('search_restaurants', { total_restaurants: 3 }), step('view_cart', { total: 240 })] } },
  ]).flat(),
  { id: 90, role: 'user', content: 'bill', meta: {} },
  { id: 91, role: 'assistant', content: 'BILL', meta: { pending: { confirmation_id: 'c1', total: 240, needs_second: false, bill: 'BILL' }, tools: [step('preview_order', { ...cart, confirmation_id: 'c1', deliver_to: 'Bengaluru', warnings: [] })] } },
];

export async function signedIn(page: Page) {
  const user = { name: 'Asha', email: null, diet: 'veg', allergens: ['peanut'], city: 'Bengaluru', address: null, lat: null, lng: null, budget: 500 };
  const answers: Record<string, unknown> = { me: { user }, cart, orders: { orders: [past] }, weather: { weather: null }, chat: { messages } };
  await page.route('**/api/**', (r) => r.fulfill({ json: answers[new URL(r.request().url()).pathname.slice(5)] ?? {} }));
  await page.addInitScript(() => {
    const real = window.fetch;
    window.fetch = (url, init) => {
      if (url !== '/api/chat' || init?.method !== 'POST') return real(url, init);
      const body = new ReadableStream({ start(c) { (window as any).reply = (e: object | null) => (e ? c.enqueue(new TextEncoder().encode(`${JSON.stringify(e)}\n`)) : c.close()); } });
      return Promise.resolve(new Response(body));
    };
  });
  await page.goto('/');
  await page.getByRole('button', { name: /^Confirm order/ }).waitFor();
}

export async function friend(page: Page) {
  await page.route('**/api/group/**', (r) => r.fulfill({ json: { host: 'Asha', city: 'Bengaluru', restaurant: 'Test Kitchen', open: true, items: [{ ...item, added_by: ['Ravi'] }], dishes: offer } }));
  await page.goto('/g/abcdefghijklmnop');
  await page.getByLabel('Your name').waitFor();
}

/** A few lines of the reply, as the server would stream them. */
export const words = (page: Page, n: number) => page.evaluate(async (n) => {
  for (let i = 0; i < n; i++) { (window as any).reply({ type: 'text', delta: `line ${i}\n\n` }); await new Promise((r) => setTimeout(r, 30)); }
}, n);
export const finish = (page: Page) => page.evaluate(() => { (window as any).reply({ type: 'done', model: 'code', tokens: 0 }); (window as any).reply(null); });
