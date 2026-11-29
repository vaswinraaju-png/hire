export type Tpl = {
  id: string; label: string; blurb: string; swatch: string;
  align: 'left' | 'center'; nameSize: number; nameColor: string; nameCaps: boolean;
  tagSize: number; tagColor: string; tagBold: boolean; tagItalic: boolean; tagBar: string | null;
  contactColor: string; headColor: string; headSize: number; headRule: 'full' | 'hair' | 'none'; headRuleColor: string;
  headBar: boolean; headAlign: 'left' | 'center'; headSpace: number; headBefore: number; headAfter: number;
  bodyColor: string; labelColor: string; dateColor: string; subColor: string; boldNums: boolean; entryBefore: number;
};

export const TPLS: Record<string, Tpl> = {
  modern: {
    id: 'modern', label: 'Modern', blurb: 'Navy accents, clean hierarchy', swatch: '#1F3A5F',
    align: 'left', nameSize: 22, nameColor: '#1F3A5F', nameCaps: false,
    tagSize: 11, tagColor: '#334155', tagBold: true, tagItalic: false, tagBar: null,
    contactColor: '#475569', headColor: '#1F3A5F', headSize: 10, headRule: 'full', headRuleColor: '#1F3A5F',
    headBar: false, headAlign: 'left', headSpace: 0.8, headBefore: 6, headAfter: 2,
    bodyColor: '#111827', labelColor: '#1F3A5F', dateColor: '#64748B', subColor: '#334155', boldNums: true, entryBefore: 5,
  },
  executive: {
    id: 'executive', label: 'Executive', blurb: 'Centered, refined, charcoal and gold', swatch: '#8A6D3B',
    align: 'center', nameSize: 20, nameColor: '#1F2937', nameCaps: true,
    tagSize: 10.5, tagColor: '#8A6D3B', tagBold: false, tagItalic: true, tagBar: null,
    contactColor: '#4B5563', headColor: '#1F2937', headSize: 10, headRule: 'hair', headRuleColor: '#9CA3AF',
    headBar: false, headAlign: 'center', headSpace: 1.6, headBefore: 8, headAfter: 3,
    bodyColor: '#111827', labelColor: '#1F2937', dateColor: '#6B7280', subColor: '#4B5563', boldNums: true, entryBefore: 6,
  },
  bold: {
    id: 'bold', label: 'Bold', blurb: 'Teal bar, strong headings, compact', swatch: '#0F766E',
    align: 'left', nameSize: 26, nameColor: '#0F766E', nameCaps: false,
    tagSize: 10.5, tagColor: '#0F766E', tagBold: true, tagItalic: false, tagBar: '#E6F4F1',
    contactColor: '#374151', headColor: '#0F766E', headSize: 10.5, headRule: 'none', headRuleColor: '#0F766E',
    headBar: true, headAlign: 'left', headSpace: 0.6, headBefore: 6, headAfter: 2,
    bodyColor: '#111827', labelColor: '#0F766E', dateColor: '#6B7280', subColor: '#374151', boldNums: true, entryBefore: 5,
  },
  classic: {
    id: 'classic', label: 'Classic', blurb: 'Plain black and white, strict ATS', swatch: '#000000',
    align: 'center', nameSize: 16, nameColor: '#000000', nameCaps: false,
    tagSize: 11, tagColor: '#000000', tagBold: true, tagItalic: false, tagBar: null,
    contactColor: '#000000', headColor: '#000000', headSize: 10, headRule: 'full', headRuleColor: '#000000',
    headBar: false, headAlign: 'left', headSpace: 0, headBefore: 5, headAfter: 2,
    bodyColor: '#000000', labelColor: '#000000', dateColor: '#000000', subColor: '#000000', boldNums: false, entryBefore: 4,
  },
};
export const TPL_IDS = ['modern', 'executive', 'bold', 'classic'];
export const TPL_LIST = TPL_IDS.map((i) => TPLS[i]);
