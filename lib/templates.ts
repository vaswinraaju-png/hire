export type Tpl = {
  id: string; label: string; blurb: string; swatch: string;
  align: 'left' | 'center'; nameSize: number; nameColor: string; nameCaps: boolean;
  tagSize: number; tagColor: string; tagBold: boolean; tagItalic: boolean; tagBar: string | null;
  contactColor: string; headColor: string; headSize: number; headRule: 'full' | 'hair' | 'none'; headRuleColor: string;
  headBar: boolean; headAlign: 'left' | 'center'; headSpace: number; headBefore: number; headAfter: number;
  bodyColor: string; labelColor: string; dateColor: string; subColor: string; boldNums: boolean; entryBefore: number; dateLeft: boolean;
};

export const TPLS: Record<string, Tpl> = {
  executive: {
    id: 'executive', label: 'Executive', blurb: 'Centered, refined, charcoal and gold', swatch: '#8A6D3B',
    align: 'center', nameSize: 20, nameColor: '#1F2937', nameCaps: true,
    tagSize: 10.5, tagColor: '#8A6D3B', tagBold: false, tagItalic: true, tagBar: null,
    contactColor: '#4B5563', headColor: '#1F2937', headSize: 10, headRule: 'hair', headRuleColor: '#9CA3AF',
    headBar: false, headAlign: 'center', headSpace: 1.6, headBefore: 8, headAfter: 3,
    bodyColor: '#111827', labelColor: '#1F2937', dateColor: '#6B7280', subColor: '#4B5563', boldNums: true, entryBefore: 6, dateLeft: false,
  },
  minimal: {
    id: 'minimal', label: 'Minimal', blurb: 'Airy, light rules, quiet indigo accent', swatch: '#4338CA',
    align: 'left', nameSize: 24, nameColor: '#111827', nameCaps: false,
    tagSize: 11, tagColor: '#4338CA', tagBold: false, tagItalic: false, tagBar: null,
    contactColor: '#6B7280', headColor: '#111827', headSize: 9.5, headRule: 'hair', headRuleColor: '#D1D5DB',
    headBar: false, headAlign: 'left', headSpace: 1.8, headBefore: 10, headAfter: 3,
    bodyColor: '#1F2937', labelColor: '#4338CA', dateColor: '#6B7280', subColor: '#6B7280', boldNums: true, entryBefore: 7, dateLeft: false,
  },
  timeline: {
    id: 'timeline', label: 'Timeline', blurb: 'Dates on the left, deep green headings', swatch: '#166534',
    align: 'left', nameSize: 23, nameColor: '#14532D', nameCaps: false,
    tagSize: 11, tagColor: '#166534', tagBold: true, tagItalic: false, tagBar: null,
    contactColor: '#374151', headColor: '#166534', headSize: 10.5, headRule: 'full', headRuleColor: '#166534',
    headBar: false, headAlign: 'left', headSpace: 1, headBefore: 8, headAfter: 3,
    bodyColor: '#111827', labelColor: '#166534', dateColor: '#166534', subColor: '#374151', boldNums: true, entryBefore: 6, dateLeft: true,
  },
  classic: {
    id: 'classic', label: 'Classic', blurb: 'Plain black and white, strict ATS', swatch: '#000000',
    align: 'center', nameSize: 16, nameColor: '#000000', nameCaps: false,
    tagSize: 11, tagColor: '#000000', tagBold: true, tagItalic: false, tagBar: null,
    contactColor: '#000000', headColor: '#000000', headSize: 10, headRule: 'full', headRuleColor: '#000000',
    headBar: false, headAlign: 'left', headSpace: 0, headBefore: 5, headAfter: 2,
    bodyColor: '#000000', labelColor: '#000000', dateColor: '#000000', subColor: '#000000', boldNums: false, entryBefore: 4, dateLeft: false,
  },
};
// older saved CVs used 'modern' or 'bold': they now open as Minimal
TPLS.modern = TPLS.minimal;
TPLS.bold = TPLS.minimal;
export const TPL_IDS = ['minimal', 'executive', 'timeline', 'classic'];
export const TPL_LIST = TPL_IDS.map((i) => TPLS[i]);
