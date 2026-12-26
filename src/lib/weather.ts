// Weather for a suggestion like "It is raining in Mumbai". Uses the centre of the user's city, never their own
// location, and is optional everywhere: no answer in 1.5 seconds means no suggestion.
import { CITY_CENTRE } from './commerce.ts';

export type Weather = { temp: number; raining: boolean };
const seen = new Map<string, { until: number; value: Weather | null }>();

export async function weather(city: string): Promise<Weather | null> {
  const known = seen.get(city);
  if (known && known.until > Date.now()) return known.value;
  let value: Weather | null = null;
  try {
    const { lat, lng } = CITY_CENTRE[city];
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,precipitation`, { signal: AbortSignal.timeout(1500) });
    const now = (await r.json()).current;
    if (Number.isFinite(now?.temperature_2m)) value = { temp: Math.round(now.temperature_2m), raining: now.precipitation > 0.1 };
  } catch { /* a suggestion is not worth an error */ }
  seen.set(city, { until: Date.now() + (value ? 30 : 5) * 60_000, value });
  return value;
}
