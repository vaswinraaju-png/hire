// Client-safe helpers (no server imports)
// ---------- resume JSON cleanup ----------
export type Cv = {
  name: string; tagline: string; city: string; phone: string; email: string; linkedin: string; relocation: string;
  summary: string; skills: { label: string; items: string }[];
  sections: { title: string; entries: { heading: string; sub: string; dates: string; bullets: string[] }[]; projects: { name: string; bullets: string[] }[] }[];
};
const s = (x: any) => String(x ?? '').replace(/\s*[—–]\s*/g, ' - ').replace(/\s+/g, ' ').trim();
const arr = (x: any) => (Array.isArray(x) ? x : []);
export function cleanCv(r: any): Cv {
  return {
    name: s(r.name), tagline: s(r.tagline), city: s(r.city), phone: s(r.phone), email: s(r.email), linkedin: s(r.linkedin),
    relocation: s(r.relocation), summary: s(r.summary),
    skills: arr(r.skills).map((k: any) => ({ label: s(k.label), items: Array.isArray(k.items) ? k.items.map(s).join(', ') : s(k.items) })).filter((k: any) => k.label || k.items),
    sections: arr(r.sections).map((x: any) => ({
      title: s(x.title),
      entries: arr(x.entries).map((e: any) => ({ heading: s(e.heading), sub: s(e.sub), dates: s(e.dates), bullets: arr(e.bullets).map(s).filter(Boolean) })),
      projects: arr(x.projects).map((p: any) => ({ name: s(p.name), bullets: arr(p.bullets).map(s).filter(Boolean) })),
    })),
  };
}

// ---------- one page estimate (points) ----------
export function estimatePt(cv: Cv) {
  const L = 12.2, ln = (t: string, cpl = 112) => Math.max(1, Math.ceil((t || '').length / cpl));
  let pt = 22 + ln(cv.tagline) * 13.4 + ln([cv.city, cv.phone, cv.email, cv.linkedin].filter(Boolean).join(' | ')) * L;
  if (cv.relocation) pt += ln(cv.relocation) * L;
  const head = () => { pt += 5 + L + 3; };
  head(); pt += ln(cv.summary) * L;
  head(); cv.skills.forEach((k) => (pt += ln(k.label + ': ' + k.items) * L));
  cv.sections.forEach((sec) => {
    head();
    sec.entries.forEach((e) => { pt += 2 + ln([e.heading, e.sub, e.dates].join('  ')) * L; e.bullets.forEach((b) => (pt += ln(b, 104) * L)); });
    if (sec.projects.length) { pt += L + 2; sec.projects.forEach((p) => { pt += L; p.bullets.forEach((b) => (pt += ln(b, 104) * L)); }); }
  });
  return pt;
}
export const fitsOnePage = (cv: Cv) => estimatePt(cv) <= 742;
export const pagesEst = (cv: Cv) => Math.max(1, Math.ceil(estimatePt(cv) / 742));

export function fileName(name: string, role: string, company: string) {
  const p = (x: string) => (x || '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  return [p(name), p(role), p(company)].filter(Boolean).join('_') || 'Resume';
}

// Bold the measured numbers inside bullets (amounts, percentages, multiples, decimals)
const NUM = /(₹\s?[\d,]+(?:\.\d+)?(?:\s?(?:Cr|L|K|M))?|\d+(?:\.\d+)?\s?(?:%|[Xx](?![A-Za-z])|[KLM](?![A-Za-z]))|\b\d+\.\d+\b)/g;
export function splitNums(t: string): { t: string; b: boolean }[] {
  const out: { t: string; b: boolean }[] = [];
  let last = 0;
  for (const m of t.matchAll(NUM)) {
    const i = m.index || 0;
    if (i > last) out.push({ t: t.slice(last, i), b: false });
    out.push({ t: m[0], b: true });
    last = i + m[0].length;
  }
  if (last < t.length) out.push({ t: t.slice(last), b: false });
  return out;
}

// ---------- guest preview masking: keep the top half real, scramble the rest (same lengths) ----------
function scramble(t: string) {
  let k = 7;
  return (t || '').replace(/[A-Za-z]/g, (ch) => { k = (k * 31 + ch.charCodeAt(0)) % 26; const c = String.fromCharCode(97 + k); return ch === ch.toUpperCase() ? c.toUpperCase() : c; });
}
export function maskCv(cv: Cv): Cv {
  const c: Cv = JSON.parse(JSON.stringify(cv));
  const total = c.sections.reduce((n, s) => n + s.entries.reduce((m, e) => m + e.bullets.length + 1, 0) + s.projects.reduce((m, p) => m + p.bullets.length + 1, 0), 0);
  const keep = Math.ceil(total / 2) - 1;
  let seen = 0;
  c.sections.forEach((s) => {
    s.entries.forEach((e) => {
      if (seen >= keep) { e.heading = scramble(e.heading); e.sub = scramble(e.sub); e.dates = scramble(e.dates); e.bullets = e.bullets.map(scramble); }
      seen += e.bullets.length + 1;
    });
    s.projects.forEach((p) => {
      if (seen >= keep) { p.name = scramble(p.name); p.bullets = p.bullets.map(scramble); }
      seen += p.bullets.length + 1;
    });
  });
  return c;
}
