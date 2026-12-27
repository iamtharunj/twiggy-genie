export type User = { name: string; email: string | null; diet: string; allergens: string[]; city: string; address: string | null; lat: number | null; lng: number | null; budget: number };
export type Line = { dish_id: string; name: string; price: number; quantity: number; line_total: number; allergens?: string[]; veg_type?: string; added_by?: string[] };
export type Cart = { group?: string | null; restaurant: { id: string; name: string } | null; items: Line[]; total: number; budget: number; over_budget: boolean; eta_minutes: number | null };
export type Bill = Cart & { confirmation_id: string; deliver_to: string; warnings: string[] };
export type Order = { order_id: string; status: string; restaurant: string; items: Line[]; total: number; eta_minutes: number; placed_at: string };
export type Pending = { confirmation_id: string; total: number; needs_second: boolean; asked_again?: boolean; bill: string };
export type Offer = { id: string; dish: string; restaurant: string; price: number; veg_type?: string; spice?: number; rating?: number; minutes?: number; allergens?: string[]; flavours?: string[]; high_in?: string[] };
export type ToolEvent = { name: string; args: Record<string, unknown>; ok: boolean; result: unknown; ms: number };

export const DIETS = [['veg', 'Veg'], ['jain', 'Jain'], ['eggetarian', 'Eggetarian'], ['nonveg', 'Non-veg']] as const;
export const ALLERGENS = [['dairy', 'Dairy'], ['egg', 'Egg'], ['gluten', 'Gluten'], ['peanut', 'Peanut'], ['shellfish', 'Shellfish'], ['soy', 'Soy'], ['tree_nut', 'Tree nuts']] as const;
export const CITIES = ['Bengaluru', 'Mumbai', 'Delhi', 'Hyderabad', 'Chennai', 'Pune'];

export const isActive = (o: Order) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED';
export const rupee = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const OFFLINE = 'No connection. Check your network and try again.';

export async function request(path: string, method = 'GET', body?: unknown): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(`/api/${path}`, { method, ...(body ? { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}) });
  } catch {
    throw new ApiError(OFFLINE, 0);
  }
  if (!res.ok) {
    const e = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new ApiError(e?.error?.message ?? 'Something went wrong on our side. Try again.', res.status);
  }
  return res;
}

export const api = async <T,>(path: string, method?: string, body?: unknown) => (await request(path, method, body)).json() as Promise<T>;
