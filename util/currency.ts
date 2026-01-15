export type FxRates = Record<string, number>;

const API = 'https://open.er-api.com/v6/latest/SAR';
const CACHE_MS = 60 * 60 * 1000;

let cache: { at: number; rates: FxRates } | null = null;

export async function getRates(): Promise<FxRates> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.rates;

  const res = await fetch(API);
  const data = await res.json();
  if (data.result !== 'success') throw new Error('Currency API error');

  cache = { at: Date.now(), rates: { ...data.rates, SAR: 1 } };
  return cache.rates;
}

export async function convert(
  amount: number,
  base: string,
  targets: string[]
): Promise<FxRates> {
  const rates = await getRates();
  const baseRate = rates[base.toUpperCase()];
  if (!baseRate) throw new Error(`Unsupported base currency: ${base}`);

  const amountInSar = amount / baseRate;
  const result: FxRates = {};

  targets.forEach((code) => {
    const r = rates[code];
    if (r) result[code] = +(amountInSar * r).toFixed(2);
  });

  return result;
}
