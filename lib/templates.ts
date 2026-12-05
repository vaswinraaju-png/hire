export type Tpl = {
  id: string; label: string; blurb: string; swatch: string;
  align: 'left' | 'center'; nameSize: number; nameColor: string; nameCaps: boolean;
  tagSize: number; tagColor: string; tagBold: boolean; tagItalic: boolean; tagBar: string | null;
  contactColor: string; headColor: string; headSize: number; headRule: 'full' | 'hair' | 'none'; headRuleColor: string;
  headBar: boolean; headAlign: 'left' | 'center'; headSpace: number; headBefore: number; headAfter: number;
  bodyColor: string; labelColor: string; dateColor: string; subColor: string; boldNums: boolean; entryBefore: number; dateLeft: boolean;
  band?: string; dots?: boolean;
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
  fresher: {
    id: 'fresher', label: 'Fresher', blurb: 'Timeline dots, clean grey rules. Best for freshers', swatch: '#374151',
    align: 'left', nameSize: 24, nameColor: '#374151', nameCaps: false,
    tagSize: 11, tagColor: '#6B7280', tagBold: false, tagItalic: false, tagBar: null,
    contactColor: '#4B5563', headColor: '#1F2937', headSize: 10.5, headRule: 'full', headRuleColor: '#9CA3AF',
    headBar: false, headAlign: 'left', headSpace: 0.5, headBefore: 9, headAfter: 3,
    bodyColor: '#374151', labelColor: '#1F2937', dateColor: '#6B7280', subColor: '#4B5563', boldNums: false, entryBefore: 7, dateLeft: false, dots: true,
  },
  sidebar: {
    id: 'sidebar', label: 'Sidebar', blurb: 'Grey header band, spaced headings. Best for freshers', swatch: '#6B7280',
    align: 'center', nameSize: 26, nameColor: '#2D2D2D', nameCaps: false,
    tagSize: 12, tagColor: '#2D2D2D', tagBold: false, tagItalic: false, tagBar: null,
    contactColor: '#4B5563', headColor: '#2D2D2D', headSize: 10.5, headRule: 'hair', headRuleColor: '#BDBDBD',
    headBar: false, headAlign: 'left', headSpace: 2.5, headBefore: 10, headAfter: 4,
    bodyColor: '#374151', labelColor: '#2D2D2D', dateColor: '#6B7280', subColor: '#4B5563', boldNums: false, entryBefore: 7, dateLeft: false, band: '#F1F1F1',
  },
  campus: {
    id: 'campus', label: 'Campus', blurb: 'Navy name, blue rules, bold headings. Best for freshers', swatch: '#1E3A5F',
    align: 'left', nameSize: 25, nameColor: '#1E3A5F', nameCaps: false,
    tagSize: 12.5, tagColor: '#1E3A5F', tagBold: false, tagItalic: false, tagBar: null,
    contactColor: '#374151', headColor: '#1E3A5F', headSize: 11.5, headRule: 'full', headRuleColor: '#6E7BD8',
    headBar: false, headAlign: 'left', headSpace: 0, headBefore: 10, headAfter: 3,
    bodyColor: '#1F2937', labelColor: '#1E3A5F', dateColor: '#4B5563', subColor: '#374151', boldNums: false, entryBefore: 6, dateLeft: false,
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
// older saved CVs used removed styles: they now open as Classic
TPLS.minimal = TPLS.classic;
TPLS.timeline = TPLS.classic;
TPLS.modern = TPLS.classic;
TPLS.bold = TPLS.classic;
export const TPL_IDS = ['classic', 'executive', 'fresher', 'sidebar', 'campus'];
export const TPL_LIST = TPL_IDS.map((i) => TPLS[i]);
