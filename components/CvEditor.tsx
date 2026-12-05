'use client';
import { useState } from 'react';
import CvPreview from './CvPreview';
import { TPL_LIST, TPLS } from '@/lib/templates';
import type { Cv } from '@/lib/shared';

export default function CvEditor({ id, cv: init, template, filename, onNew, status, onStatus, statuses }: { status?: string; onStatus?: (s: string) => void; statuses?: string[]; id: string; cv: Cv; template: string; filename: string; onNew: () => void }) {
  const [cv, setCv] = useState<Cv>(init);
  const [tpl, setTpl] = useState(TPLS[template]?.id || 'classic');
  const [edit, setEdit] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [pages, setPages] = useState(1);
  const [busy, setBusy] = useState(false);

  async function persist() {
    setBusy(true);
    await fetch('/api/cvs/' + id, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ content: cv, template: tpl, saved: true }) });
    setDirty(false); setBusy(false);
  }
  async function dl(fmt: 'docx' | 'pdf') {
    if (dirty) await persist();
    window.location.href = `/api/cvs/${id}/download?format=${fmt}`;
  }
  return (
    <div>
      <div className="chips" style={{ marginBottom: 10 }}>
        {TPL_LIST.map((t) => (
          <button key={t.id} type="button" className={'tplb' + (tpl === t.id ? ' on' : '')} onClick={() => { setTpl(t.id); setDirty(true); }}>
            <i style={{ background: t.swatch }} />{t.label}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8 }}>
        <button className="btn sm" type="button" onClick={() => setEdit(!edit)}>{edit ? 'Done editing' : 'Edit text'}</button>
        <span className={pages > 2 ? 'pill w' : 'pill'}>{pages} page{pages === 1 ? '' : 's'}{pages > 2 ? ': consider trimming' : ''}</span>
        {edit && <span style={{ fontSize: 13, color: 'var(--mut)' }}>Tap any text to edit. Edits are free.</span>}
      </div>
      <CvPreview cv={cv} tplId={tpl} edit={edit} onChange={(c) => { setCv(c); setDirty(true); }} onPages={setPages} />
      <div style={{ fontSize: 13, color: 'var(--mut)', marginTop: 6 }}>File: {filename}</div>
      <div className="actions">
        <button className="btn pri" type="button" onClick={() => dl('docx')}>Download Word</button>
        <button className="btn pri" type="button" onClick={() => dl('pdf')}>Download PDF</button>
        <button className="btn" type="button" onClick={persist} disabled={busy || !dirty}>{dirty ? 'Save changes' : 'Saved'}</button>
        <button className="btn" type="button" onClick={onNew}>Tailor another</button>
        {onStatus && <select className="stsel" value={status} onChange={(e) => onStatus(e.target.value)} aria-label="Status">{(statuses || []).map((s) => <option key={s} value={s}>{s}</option>)}</select>}
      </div>
    </div>
  );
}
