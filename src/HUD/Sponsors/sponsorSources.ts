export const sponsorSlots = 6;
export function sponsorSources(value: unknown, alternative: unknown, endpoint: string, localEndpoint: string): string[] {
  const urls: string[] = [];
  const add = (v: unknown) => {
    if (typeof v !== 'string') return;
    const url = v.trim();
    if (/^(https?:\/\/|data:image\/|blob:|\/|\.\.?\/)/i.test(url)) urls.push(url);
  };
  add(alternative);
  add(value);
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    for (const key of ['url','src','dataUrl','dataURL','path','data']) add(obj[key]);
  }
  const selected = typeof value === 'string' ? !!value.trim() : !!value;
  if (selected) urls.push(endpoint, localEndpoint);
  return [...new Set(urls)];
}
export function sponsorInterval(value: unknown): number {
  const n = Number(value);
  return [5,8,10,15,20].includes(n) ? n * 1000 : 8000;
}
