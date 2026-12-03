import { Document, Packer, Paragraph, TextRun, AlignmentType, TabStopType, LevelFormat, BorderStyle, ShadingType } from 'docx';
import { splitNums, type Cv } from './shared';
import { TPLS } from './templates';

const FONT = 'Calibri';
const SZ = 20; // 10pt
const W = 11906 - 2 * 864; // A4 width minus 0.6in margins
const DL = 1800; // left date column (twips) for the Timeline style
const hex = (c: string) => c.replace('#', '');

export async function buildDocx(cv: Cv, tplId = 'minimal'): Promise<Buffer> {
  const T = TPLS[tplId] || TPLS.minimal;
  const run = (text: string, o: any = {}) => new TextRun({ text, font: FONT, size: SZ, color: hex(T.bodyColor), ...o });
  const al = T.align === 'center' ? AlignmentType.CENTER : AlignmentType.LEFT;
  const out: Paragraph[] = [];

  out.push(new Paragraph({ alignment: al, spacing: { after: 20 }, children: [run(cv.name, { bold: true, size: T.nameSize * 2, color: hex(T.nameColor), allCaps: T.nameCaps, characterSpacing: T.nameCaps ? 20 : 0 })] }));
  if (cv.tagline) {
    const tr = run(cv.tagline, { bold: T.tagBold, italics: T.tagItalic, size: T.tagSize * 2, color: hex(T.tagColor) });
    out.push(T.tagBar
      ? new Paragraph({ alignment: al, spacing: { before: 40, after: 60 }, shading: { type: ShadingType.CLEAR, fill: hex(T.tagBar), color: 'auto' }, children: [tr] })
      : new Paragraph({ alignment: al, spacing: { after: 20 }, children: [tr] }));
  }
  const contact = [cv.city, cv.phone, cv.email, cv.linkedin].filter(Boolean).join(' | ');
  if (contact) out.push(new Paragraph({ alignment: al, children: [run(contact, { color: hex(T.contactColor) })] }));
  if (cv.relocation) out.push(new Paragraph({ alignment: al, children: [run(cv.relocation, { color: hex(T.contactColor) })] }));

  const heading = (t: string) => {
    const border: any = {};
    if (T.headRule === 'full') border.bottom = { style: BorderStyle.SINGLE, size: 6, color: hex(T.headRuleColor), space: 1 };
    if (T.headRule === 'hair') border.bottom = { style: BorderStyle.SINGLE, size: 2, color: hex(T.headRuleColor), space: 1 };
    if (T.headBar) border.left = { style: BorderStyle.SINGLE, size: 24, color: hex(T.headColor), space: 6 };
    return new Paragraph({
      alignment: T.headAlign === 'center' ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: { before: T.headBefore * 20, after: T.headAfter * 20 }, keepNext: true, border,
      children: [run(t.toUpperCase(), { bold: true, size: T.headSize * 2, color: hex(T.headColor), characterSpacing: Math.round(T.headSpace * 20) })],
    });
  };
  const bullet = (t: string) => new Paragraph({
    numbering: { reference: T.dateLeft ? 'bl' : 'b', level: 0 }, spacing: { after: 0 },
    children: T.boldNums ? splitNums(t).map((p) => run(p.t, p.b ? { bold: true } : {})) : [run(t)],
  });

  if (cv.summary) { out.push(heading('Summary')); out.push(new Paragraph({ spacing: { after: 0 }, children: [run(cv.summary)] })); }
  if (cv.skills.length) {
    out.push(heading('Skills'));
    cv.skills.forEach((k) => out.push(new Paragraph({ spacing: { after: 0 }, children: [run(k.label + ': ', { bold: true, color: hex(T.labelColor) }), run(k.items)] })));
  }
  cv.sections.forEach((sec) => {
    out.push(heading(sec.title));
    sec.entries.forEach((e) => {
      if (T.dateLeft) {
        const kids: TextRun[] = [run(e.dates || '', { color: hex(T.dateColor), bold: true }), run('\t'), run(e.heading, { bold: true })];
        if (e.sub) kids.push(run(', ' + e.sub, { color: hex(T.subColor) }));
        out.push(new Paragraph({ spacing: { before: T.entryBefore * 20, after: 0 }, keepNext: e.bullets.length > 0, indent: { left: DL, hanging: DL }, tabStops: [{ type: TabStopType.LEFT, position: DL }], children: kids }));
      } else {
        const kids: TextRun[] = [run(e.heading, { bold: true })];
        if (e.sub) kids.push(run(', ' + e.sub, { color: hex(T.subColor) }));
        if (e.dates) kids.push(run('\t' + e.dates, { color: hex(T.dateColor) }));
        out.push(new Paragraph({ spacing: { before: T.entryBefore * 20, after: 0 }, keepNext: e.bullets.length > 0, tabStops: [{ type: TabStopType.RIGHT, position: W }], children: kids }));
      }
      e.bullets.forEach((b) => out.push(bullet(b)));
    });
    if (sec.projects.length) {
      out.push(new Paragraph({ spacing: { before: 40, after: 0 }, keepNext: true, children: [run('Projects', { bold: true, italics: true, color: hex(T.labelColor) })] }));
      sec.projects.forEach((p) => {
        out.push(new Paragraph({ spacing: { after: 0 }, keepNext: true, children: [run(p.name, { bold: true })] }));
        p.bullets.forEach((b) => out.push(bullet(b)));
      });
    }
  });

  const doc = new Document({
    creator: cv.name, title: cv.name + ' Resume',
    styles: { default: { document: { run: { font: FONT, size: SZ } } } },
    numbering: { config: [{ reference: 'bl', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: DL + 300, hanging: 220 } } } }] }, { reference: 'b', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 220 } } } }] }] },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 864, bottom: 864, left: 864, right: 864 } } }, children: out }],
  });
  return Packer.toBuffer(doc);
}
