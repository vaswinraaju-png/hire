import React from 'react';
import path from 'path';
import { Document, Page, Text, View, Font, renderToBuffer } from '@react-pdf/renderer';
import { splitNums, type Cv } from './shared';
import { TPLS } from './templates';

const dir = path.join(process.cwd(), 'assets', 'fonts');
import fs from 'fs';
const HAS_FONTS = fs.existsSync(path.join(dir, 'Carlito-Regular.ttf'));
if (HAS_FONTS) Font.register({
  family: 'Carlito',
  fonts: [
    { src: path.join(dir, 'Carlito-Regular.ttf'), fontWeight: 400 },
    { src: path.join(dir, 'Carlito-Bold.ttf'), fontWeight: 700 },
    { src: path.join(dir, 'Carlito-Italic.ttf'), fontWeight: 400, fontStyle: 'italic' },
    { src: path.join(dir, 'Carlito-BoldItalic.ttf'), fontWeight: 700, fontStyle: 'italic' },
  ],
});
Font.registerHyphenationCallback((w) => [w]);

function Doc({ cv, tplId }: { cv: Cv; tplId: string }) {
  const T = TPLS[tplId] || TPLS.classic;
  const center = T.align === 'center';
  const base: any = { fontFamily: HAS_FONTS ? 'Carlito' : 'Helvetica', fontSize: 10, lineHeight: 1.2, color: T.bodyColor };
  const contact = [cv.city, cv.phone, cv.email, cv.linkedin].filter(Boolean).join(' | ');

  const H = ({ t }: { t: string }) => {
    const v: any = { marginTop: T.headBefore, marginBottom: T.headAfter };
    if (T.headRule !== 'none') { v.borderBottomWidth = T.headRule === 'full' ? 0.75 : 0.4; v.borderBottomColor = T.headRuleColor; v.borderBottomStyle = 'solid'; v.paddingBottom = 1; }
    if (T.headBar) { v.borderLeftWidth = 3; v.borderLeftColor = T.headColor; v.borderLeftStyle = 'solid'; v.paddingLeft = 6; }
    return (
      <View style={v} minPresenceAhead={30}>
        <Text style={{ fontWeight: 700, fontSize: T.headSize, color: T.headColor, textTransform: 'uppercase', letterSpacing: T.headSpace, textAlign: T.headAlign }}>{t}</Text>
      </View>
    );
  };
  const B = ({ t }: { t: string }) => (
    <View style={{ flexDirection: 'row', paddingLeft: 6 }} wrap={false}>
      <Text style={{ width: 11 }}>{'•'}</Text>
      <Text style={{ flex: 1 }}>
        {T.boldNums ? splitNums(t).map((p, i) => (p.b ? <Text key={i} style={{ fontWeight: 700 }}>{p.t}</Text> : <Text key={i}>{p.t}</Text>)) : t}
      </Text>
    </View>
  );

  return (
    <Document title={cv.name + ' Resume'} author={cv.name}>
      <Page size="A4" style={{ ...base, padding: 43.2 }}>
        <View style={T.band ? { backgroundColor: T.band, marginTop: -43.2, marginHorizontal: -43.2, paddingTop: 43.2, paddingBottom: 14, paddingHorizontal: 43.2, marginBottom: 4 } : {}}>
        <Text style={{ fontWeight: 700, fontSize: T.nameSize, color: T.nameColor, textAlign: T.align, textTransform: T.nameCaps ? 'uppercase' : 'none', letterSpacing: T.nameCaps ? 1 : 0, marginBottom: 3, lineHeight: 1.25 }}>{cv.name}</Text>
        {cv.tagline ? (
          <View style={T.tagBar ? { backgroundColor: T.tagBar, paddingVertical: 3, paddingHorizontal: 6, marginTop: 2, marginBottom: 3 } : { marginBottom: 1 }}>
            <Text style={{ fontSize: T.tagSize, fontWeight: T.tagBold ? 700 : 400, fontStyle: T.tagItalic ? 'italic' : 'normal', color: T.tagColor, textAlign: T.align, lineHeight: 1.25 }}>{cv.tagline}</Text>
          </View>
        ) : null}
        {contact ? <Text style={{ textAlign: T.align, color: T.contactColor }}>{contact}</Text> : null}
        {cv.relocation ? <Text style={{ textAlign: T.align, color: T.contactColor }}>{cv.relocation}</Text> : null}
        </View>

        {cv.summary ? (<><H t="Summary" /><Text>{cv.summary}</Text></>) : null}
        {cv.skills.length ? (
          <>
            <H t="Skills" />
            {cv.skills.map((k, i) => (
              <Text key={i}><Text style={{ fontWeight: 700, color: T.labelColor }}>{k.label}: </Text>{k.items}</Text>
            ))}
          </>
        ) : null}
        {cv.sections.map((s, si) => (
          <View key={si}>
            <H t={s.title} />
            {s.entries.map((e, ei) => (
              T.dateLeft ? (
                <View key={ei} wrap={false} style={{ marginTop: T.entryBefore, flexDirection: 'row' }}>
                  <Text style={{ width: 104, color: T.dateColor, fontWeight: 700 }}>{e.dates}</Text>
                  <View style={{ flex: 1 }}>
                    <Text minPresenceAhead={24}>
                      <Text style={{ fontWeight: 700 }}>{e.heading}</Text>
                      {e.sub ? <Text style={{ color: T.subColor }}>{', ' + e.sub}</Text> : null}
                    </Text>
                    {e.bullets.map((b, bi) => <B key={bi} t={b} />)}
                  </View>
                </View>
              ) : (
              <View key={ei} style={{ marginTop: T.entryBefore, ...(T.dots ? { borderLeftWidth: 1, borderLeftColor: '#9CA3AF', borderLeftStyle: 'solid', paddingLeft: 9, marginLeft: 3 } : {}) }}>
                {T.dots ? <View style={{ position: 'absolute', left: -4.5, top: 3, width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#4B5563' }} /> : null}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }} minPresenceAhead={24}>
                  <Text style={{ flex: 1 }}>
                    <Text style={{ fontWeight: 700 }}>{e.heading}</Text>
                    {e.sub ? <Text style={{ color: T.subColor }}>{', ' + e.sub}</Text> : null}
                  </Text>
                  {e.dates ? <Text style={{ color: T.dateColor, marginLeft: 8 }}>{e.dates}</Text> : null}
                </View>
                {e.bullets.map((b, bi) => <B key={bi} t={b} />)}
              </View>
              )
            ))}
            {s.projects.length ? (
              <View style={{ marginTop: 2 }}>
                <Text style={{ fontWeight: 700, fontStyle: 'italic', color: T.labelColor }}>Projects</Text>
                {s.projects.map((p, pi) => (
                  <View key={pi}>
                    <Text style={{ fontWeight: 700 }}>{p.name}</Text>
                    {p.bullets.map((b, bi) => <B key={bi} t={b} />)}
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        ))}
      </Page>
    </Document>
  );
}

export async function buildPdf(cv: Cv, tplId = 'classic'): Promise<Buffer> {
  if (!HAS_FONTS) cv = JSON.parse(JSON.stringify(cv).replace(/\u20B9/g, 'Rs '));
  return renderToBuffer(<Doc cv={cv} tplId={tplId} />);
}
