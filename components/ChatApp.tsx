'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Brand from './Brand';
import { useRouter } from 'next/navigation';
import CvEditor from './CvEditor';

const MOT = [
  'One tailored CV today beats ten generic ones tomorrow.',
  'You only need one yes. Keep knocking.',
  'Your experience is real. Let the CV say it clearly.',
  'Small daily applications turn into offers.',
  'Recruiters read fast. Make your first line count.',
  'A rejection just reroutes you to the right door.',
];
const MILES: [number, string][] = [[1, 'First CV tailored'], [10, 'Momentum: 10 done'], [25, 'Quarter century'], [50, 'Fifty strong'], [70, 'Seventy strong'], [100, 'Century']];
const STAT = ['tailored', 'applied', 'interview', 'offer'];
const PREF_FIELDS: [string, string][] = [['city', 'City'], ['phone', 'Phone'], ['email', 'Email'], ['linkedin', 'LinkedIn URL'], ['relocation', 'Relocation line (e.g. Open to relocate)'], ['targetRoles', 'Target roles'], ['noticePeriod', 'Notice period / joining date']];

type Msg = { id: number; who: 'bot' | 'user'; t: 'text' | 'q' | 'plan' | 'done' | 'busy'; text?: string; data?: any };
let uid = 1;

function streak(cvs: any[]) {
  const days = new Set(cvs.map((c) => new Date(c.created_at).toDateString()));
  let n = 0;
  const d = new Date();
  if (!days.has(d.toDateString())) d.setDate(d.getDate() - 1);
  while (days.has(d.toDateString())) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const Arrow = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>);
const Plus = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>);
const Menu = () => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>);

export default function ChatApp() {
  const r = useRouter();
  const [me, setMe] = useState<any>(null);
  const [cvs, setCvs] = useState<any[]>([]);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [stage, setStage] = useState<'idle' | 'busy' | 'answer' | 'plan' | 'done'>('idle');
  const [jd, setJd] = useState('');
  const [meta, setMeta] = useState<any>({});
  const [answers, setAnswers] = useState<string[]>([]);
  const [plan, setPlan] = useState<any>(null);
  const [modal, setModal] = useState<'' | 'prefs' | 'resume'>('');
  const [drawer, setDrawer] = useState(false);
  const [col, setCol] = useState(false);
  useEffect(() => { try { setCol(localStorage.getItem('sbc') === '1'); } catch {} }, []);
  const toggleCol = () => { const v = !col; setCol(v); try { localStorage.setItem('sbc', v ? '1' : '0'); } catch {} };
  const [mi, setMi] = useState(0);
  const [boom, setBoom] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const push = useCallback((m: Omit<Msg, 'id'>) => setMsgs((x) => [...x.filter((y) => y.t !== 'busy'), { ...m, id: uid++ }]), []);
  const loadMe = useCallback(async () => {
    const x = await fetch('/api/me');
    if (!x.ok) { r.replace('/login'); return null; }
    const j = await x.json();
    if (!j.planActive) { r.replace('/checkout'); return null; }
    setMe(j);
    return j;
  }, [r]);
  const loadCvs = useCallback(async () => { const x = await fetch('/api/cvs'); if (x.ok) setCvs((await x.json()).cvs); }, []);

  useEffect(() => {
    (async () => {
      const j = await loadMe();
      if (!j) return;
      loadCvs();
      if (!j.hasResume) setModal('resume');
    })();
  }, [loadMe, loadCvs]);
  useEffect(() => { const t = setInterval(() => setMi((x) => (x + 1) % MOT.length), 6000); return () => clearInterval(t); }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs, stage]);

  function bot(text: string) { push({ who: 'bot', t: 'text', text }); }
  function newChat() {
    setDrawer(false); setMsgs([]); setStage('idle'); setJd(''); setAnswers([]); setPlan(null); setMeta({});
  }
  async function api(stageName: string, extra: any = {}) {
    const res = await fetch('/api/tailor', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ stage: stageName, jd, ...extra }) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (j.code === 'auth') r.replace('/login');
      if (j.code === 'pay') r.replace('/checkout');
      throw new Error(j.error || 'Something went wrong.');
    }
    return j;
  }
  function busy(text: string) { setStage('busy'); setMsgs((x) => [...x.filter((y) => y.t !== 'busy'), { id: uid++, who: 'bot', t: 'busy', text }]); }
  function fail(e: any) { push({ who: 'bot', t: 'text', text: e.message || 'Something went wrong.' }); setStage('idle'); }

  async function submitJd() {
    if (!me?.hasResume) { setModal('resume'); return; }
    if (!['idle', 'done'].includes(stage)) return;
    if (jd.trim().length < 80) { bot('That looks short. Paste the full job description.'); return; }
    setAnswers([]); setPlan(null); setMeta({});
    push({ who: 'user', t: 'text', text: `Job description pasted (${jd.length} characters)` });
    busy('Reading the job description');
    try {
      const j = await api('questions');
      setMeta({ role: j.role, company: j.company });
      if (!j.questions.length) { await getPlan([], { role: j.role, company: j.company }); return; }
      setAnswers(j.questions.map(() => ''));
      push({ who: 'bot', t: 'q', data: { qs: j.questions, role: j.role, company: j.company } });
      setStage('answer');
    } catch (e) { fail(e); }
  }
  async function getPlan(ans: any[], m = meta) {
    busy('Drafting your plan');
    try {
      const j = await api('plan', { answers: ans, role: m.role, company: m.company });
      setPlan(j.plan); setMeta({ ...m, ans });
      push({ who: 'bot', t: 'plan', data: j.plan });
      setStage('plan');
    } catch (e) { fail(e); }
  }
  function submitAnswers(qs: string[]) {
    const ans = qs.map((q, i) => ({ q, a: answers[i] || 'No answer' }));
    push({ who: 'user', t: 'text', text: ans.map((a) => a.a).join(' | ').slice(0, 300) });
    getPlan(ans);
  }
  async function build() {
    push({ who: 'user', t: 'text', text: 'BUILD' });
    busy('Building your CV');
    try {
      const j = await api('build', { answers: meta.ans || [], plan, role: meta.role, company: meta.company });
      push({ who: 'bot', t: 'done', data: { id: j.id, cv: j.cv, filename: j.filename, template: j.template } });
      setStage('done'); setBoom(true); setTimeout(() => setBoom(false), 2800); setJd('');
      loadCvs(); loadMe();
    } catch (e) { fail(e); }
  }
  async function openCv(id: string) {
    setDrawer(false);
    const x = await fetch('/api/cvs/' + id);
    if (!x.ok) return;
    const j = await x.json();
    push({ who: 'bot', t: 'done', data: { id: j.id, cv: j.content, filename: j.filename, template: j.template } });
    setStage('done');
  }
  async function setStatus(id: string, status: string) {
    await fetch('/api/cvs/' + id, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ status }) });
    loadCvs();
  }
  async function logout() { await fetch('/api/logout', { method: 'POST' }); r.replace('/'); }

  if (!me) return <div className="center">Loading...</div>;
  const used = me.gensUsed, cap = me.cap;
  const next = MILES.find((m) => used < m[0]);
  const cnt = (s: string) => cvs.filter((c) => c.status === s).length;
  const hr = new Date().getHours();
  const greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  const first = String(me.name || '').split(' ')[0];
  const canType = ['idle', 'done'].includes(stage);

  const composer = (
    <div className="cmp">
      <textarea value={jd} rows={3} onChange={(e) => setJd(e.target.value)} placeholder="Paste the job description here"
        onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submitJd(); }} />
      <div className="cmp-row">
        <div className="cmp-l">
          <button type="button" className="ic" title="Resume" aria-label="Resume" onClick={() => setModal('resume')}><Plus /></button>
          <span>{me.hasResume ? 'Resume ready' : 'Add your resume first'}</span>
        </div>
        <button type="button" className="send" aria-label="Send" onClick={submitJd} disabled={jd.trim().length < 80}><Arrow /></button>
      </div>
    </div>
  );

  return (
    <div className={'shell' + (col ? ' collapsed' : '')}>
      {boom && <div className="cf">{Array.from({ length: 40 }).map((_, i) => <i key={i} style={{ left: (i * 2.5) % 100 + '%', background: ['#1D4ED8', '#0A0A0A', '#60A5FA', '#9CA3AF', '#3B82F6'][i % 5], animationDelay: (i % 8) * 0.12 + 's' }} />)}</div>}
      <div className={'drawer-bg' + (drawer ? ' open' : '')} onClick={() => setDrawer(false)} />
      <aside className={'side' + (drawer ? ' open' : '')}>
        <div className="top">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}><div className="logo" style={{ padding: '0 6px' }}><i /> <Brand /></div><button type="button" className="btn sm colbtn" aria-label="Collapse side pane" onClick={toggleCol}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 6l-6 6 6 6" /></svg></button></div>
          <button className="newc" onClick={newChat}><span className="pl"><Plus /></span> New CV</button>
        </div>
        <div className="scroll">
          <div className="pcard">
            <div className="t">{used} of {cap} tailored this cycle</div>
            <div className="meter"><i style={{ width: Math.min(100, (used / cap) * 100) + '%' }} /></div>
            <div className="s">{next ? `Next badge: ${next[1]} (${next[0] - used} to go)` : 'Every badge earned.'}</div>
            <div className="s">Streak: {streak(cvs)} day{streak(cvs) === 1 ? '' : 's'}</div>
          </div>
          <div className="stat4">{STAT.map((s) => <div key={s}><b>{cnt(s)}</b><span>{s}</span></div>)}</div>
          <h4>Recents</h4>
          {cvs.length === 0 && <div style={{ fontSize: 14, color: 'var(--mut)', padding: '0 8px' }}>Your CVs will show up here.</div>}
          {cvs.map((c) => (
            <div className="rec" key={c.id}>
              <button className="tt" onClick={() => openCv(c.id)}>{c.role || 'Role'}{c.company ? ' at ' + c.company : ''}</button>
              <div className="m">
                <select value={c.status} onChange={(e) => setStatus(c.id, e.target.value)} aria-label="Status">{STAT.map((s) => <option key={s} value={s}>{s}</option>)}</select>
                <a href={`/api/cvs/${c.id}/download?format=docx`}>Word</a>
                <a href={`/api/cvs/${c.id}/download?format=pdf`}>PDF</a>
              </div>
            </div>
          ))}
        </div>
        <div className="bot">
          <div className="links">
            <button className="btn sm" onClick={() => setModal('resume')}>Resume</button>
            <button className="btn sm" onClick={() => setModal('prefs')}>Preferences</button>
            <button className="btn sm" onClick={logout}>Sign out</button>
          </div>
          <div className="who"><i>{first.slice(0, 1).toUpperCase()}</i><div>{me.name}<small>{me.cycleEnd ? `Renews ${new Date(me.cycleEnd).toLocaleDateString()}` : 'Monthly plan'}</small></div></div>
        </div>
      </aside>

      <section className="main">
        <div className="bar">
          <button className="btn sm mbtn" aria-label="Menu" onClick={() => setDrawer(true)}><Menu /></button>
          <button type="button" className="btn sm expbtn" aria-label="Expand side pane" onClick={toggleCol}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg></button>
          <div className="mot" key={mi}>{msgs.length ? MOT[mi] : ''}</div>
          <button className="btn sm" onClick={newChat}>New CV</button>
        </div>

        {msgs.length === 0 ? (
          <div className="empty">
            <h1 className="hello"><i /> {greet}, {first}</h1>
            <p className="hsub" key={mi}>{MOT[mi]}</p>
            {composer}
            <div className="qchips">
              <button className="qchip" onClick={() => setModal('resume')}>{me.hasResume ? 'Update resume' : 'Upload resume'}</button>
              <button className="qchip" onClick={() => setModal('prefs')}>Set preferences</button>
            </div>
          </div>
        ) : (
          <>
            <div className="chat">
              <div className="col">
                {msgs.map((m) => (
                  <div key={m.id} className={'msg ' + m.who}>
                    <div className="bub">
                      {m.t === 'text' && <p>{m.text}</p>}
                      {m.t === 'busy' && <p>{m.text} <span className="dots"><span /><span /><span /></span></p>}
                      {m.t === 'q' && (
                        <div className="qa">
                          <p><b>{[m.data.role, m.data.company].filter(Boolean).join(' at ') || 'Quick questions'}</b>. A few quick questions so I only use facts that are true:</p>
                          {m.data.qs.map((q: string, i: number) => (
                            <div key={i}>
                              <div className="q">{i + 1}. {q}</div>
                              <input className="in" disabled={stage !== 'answer'} value={answers[i] || ''} onChange={(e) => setAnswers(answers.map((a, k) => (k === i ? e.target.value : a)))} placeholder="Your answer (or type: not applicable)" />
                            </div>
                          ))}
                          {stage === 'answer' && <button className="btn pri" style={{ marginTop: 16 }} onClick={() => submitAnswers(m.data.qs)}>Continue</button>}
                        </div>
                      )}
                      {m.t === 'plan' && (
                        <div className="plan">
                          <p><b>Plan: {[m.data.role, m.data.company].filter(Boolean).join(' at ')}</b></p>
                          <h5>Header tagline</h5><div>{m.data.tagline}</div>
                          <h5>Section order</h5>
                          <ul>{(m.data.sectionOrder || []).map((s: any, i: number) => <li key={i}><b>{s.section}</b>: {s.why}</li>)}</ul>
                          <h5>Lead with</h5>
                          <div className="chips">{[...(m.data.lead?.skills || []), ...(m.data.lead?.projects || [])].map((x: string, i: number) => <span className="chip" key={i}>{x}</span>)}</div>
                          {(m.data.notClaimed || []).length > 0 && (<><h5>Not claimed (not on your resume)</h5><ul className="nc">{m.data.notClaimed.map((x: string, i: number) => <li key={i}>{x}</li>)}</ul></>)}
                          {stage === 'plan' && <button className="btn pri" style={{ marginTop: 16, width: '100%' }} onClick={build}>BUILD</button>}
                        </div>
                      )}
                      {m.t === 'done' && (
                        <div>
                          <p><b>Your CV is ready.</b> One more door knocked. Pick a style, edit anything, then download.</p>
                          <CvEditor key={m.data.id} id={m.data.id} cv={m.data.cv} template={m.data.template} filename={m.data.filename} onNew={newChat} />
                          <p style={{ fontSize: 14, color: 'var(--mut)', marginTop: 8 }}>Applied? Mark it in the sidebar and keep the streak alive.</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={endRef} />
              </div>
            </div>
            {canType && <div className="dock">{composer}</div>}
          </>
        )}
      </section>

      {modal === 'resume' && <ResumeModal onClose={() => me.hasResume && setModal('')} onDone={async () => { setModal(''); await loadMe(); }} />}
      {modal === 'prefs' && <PrefsModal prefs={me.prefs} onClose={() => setModal('')} onDone={() => { setModal(''); loadMe(); }} />}
    </div>
  );
}

function ResumeModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function go() {
    setBusy(true); setErr('');
    const fd = new FormData();
    if (file) fd.append('file', file); else fd.append('text', text);
    const res = await fetch('/api/resume', { method: 'POST', body: fd });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) { setErr(j.error || 'Upload failed.'); setBusy(false); return; }
    onDone();
  }
  return (
    <div className="modal" onClick={onClose}>
      <div className="box" onClick={(e) => e.stopPropagation()}>
        <h1>Your base resume</h1>
        <p className="s">Upload once. Every tailored CV starts from this.</p>
        <label className="f">PDF, DOCX or TXT (max 5 MB)</label>
        <input className="in" type="file" accept=".pdf,.docx,.txt" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <label className="f">Or paste the text</label>
        <textarea className="in" rows={5} value={text} onChange={(e) => setText(e.target.value)} />
        {err && <div className="err">{err}</div>}
        <button className="btn pri" style={{ width: '100%', marginTop: 16 }} onClick={go} disabled={busy || (!file && text.length < 150)}>{busy ? 'Saving...' : 'Save resume'}</button>
      </div>
    </div>
  );
}

function PrefsModal({ prefs, onClose, onDone }: { prefs: any; onClose: () => void; onDone: () => void }) {
  const [v, setV] = useState<any>(prefs || {});
  async function go() {
    await fetch('/api/prefs', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(v) });
    onDone();
  }
  return (
    <div className="modal" onClick={onClose}>
      <div className="box" onClick={(e) => e.stopPropagation()}>
        <h1>Preferences</h1>
        <p className="s">All optional. These appear in your CV header and guide the tailoring.</p>
        <div className="grid2">
          {PREF_FIELDS.map(([k, l]) => (
            <div key={k}><label className="f">{l}</label><input className="in" value={v[k] || ''} onChange={(e) => setV({ ...v, [k]: e.target.value })} /></div>
          ))}
        </div>
        <button className="btn pri" style={{ width: '100%', marginTop: 16 }} onClick={go}>Save preferences</button>
      </div>
    </div>
  );
}
