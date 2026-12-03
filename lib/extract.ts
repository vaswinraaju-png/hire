export async function extractFile(file: File): Promise<string> {
  const buf = Buffer.from(await file.arrayBuffer());
  const n = file.name.toLowerCase();
  if (n.endsWith('.pdf')) {
    const { extractText, getDocumentProxy } = await import('unpdf');
    const pdf = await getDocumentProxy(new Uint8Array(buf));
    const { text } = await extractText(pdf, { mergePages: true });
    return String(text);
  }
  if (n.endsWith('.docx')) {
    const mammoth: any = await import('mammoth');
    const m = mammoth.default || mammoth;
    return (await m.extractRawText({ buffer: buf })).value;
  }
  return buf.toString('utf8');
}
export const cleanText = (t: string) => t.replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, 15000);
