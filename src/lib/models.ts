// Which model answers. Free plans count quota per model, so four small models last far longer than one,
// and one that just failed is skipped for a while instead of being asked again on every message.
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createGroq } from '@ai-sdk/groq';
import type { LanguageModel } from 'ai';

export type Model = { name: string; model: LanguageModel; nullable?: boolean };

// ponytail: per server instance, so each new instance finds out for itself with one failed call.
const restUntil = new Map<string, number>();

const names = (value: string | undefined, fallback: string) => (value || fallback).split(',').map((s) => s.trim()).filter(Boolean);

/** In the order to try them. Resting models are left out. */
export function models(): Model[] {
  const list: Model[] = [];
  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    const google = createGoogleGenerativeAI();
    for (const id of names(process.env.GEMINI_MODEL, 'gemini-3.5-flash-lite,gemini-3.1-flash-lite')) list.push({ name: id, model: google(id) });
  }
  if (process.env.GROQ_API_KEY) {
    const groq = createGroq();
    // Groq's models send null for fields they leave out, and Groq rejects that unless the schema allows it.
    for (const id of names(process.env.GROQ_MODEL, 'qwen/qwen3.8-27b,openai/gpt-oss-120b')) list.push({ name: id, model: groq(id), nullable: true });
  }
  return list.filter((m) => (restUntil.get(m.name) ?? 0) < Date.now());
}

export function reportFailure(name: string, error: unknown) {
  const e = error as { statusCode?: number; message?: string; responseBody?: string; lastError?: { statusCode?: number } };
  const text = `${e?.message ?? ''} ${e?.responseBody ?? ''}`;
  const limited = e?.statusCode === 429 || e?.lastError?.statusCode === 429 || /quota|rate.?limit|resource.?exhausted/i.test(text);
  const seconds = !limited ? 15 : /per ?day|daily|RPD|TPD/i.test(text) ? 1800 : 60;
  restUntil.set(name, Date.now() + seconds * 1000);
  console.error('model failed', name, text.slice(0, 200), `skipped for ${seconds}s`);
}
