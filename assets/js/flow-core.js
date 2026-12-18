(() => {
  const PROFILE_KEY = 'applysaathi.profile.v1';
  const SESSION_KEY = 'applysaathi.session.v1';
  const clean = (value, max = 24000) => String(value || '').replace(/\u0000/g, '').trim().slice(0, max);
  const getSessionId = () => {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) { id = (crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('')); sessionStorage.setItem(SESSION_KEY, id); }
    return id;
  };
  const setProfile = (profile) => sessionStorage.setItem(PROFILE_KEY, JSON.stringify({ ...profile, savedAt: Date.now() }));
  const getProfile = () => {
    try { const item = JSON.parse(sessionStorage.getItem(PROFILE_KEY) || 'null'); return item && typeof item === 'object' ? item : null; }
    catch { return null; }
  };
  const clearSession = () => { sessionStorage.removeItem(PROFILE_KEY); sessionStorage.removeItem(SESSION_KEY); };
  const status = (node, message, kind = 'info') => {
    node.textContent = message;
    node.className = `flow-status show ${kind}`;
    node.setAttribute('role', kind === 'error' ? 'alert' : 'status');
  };
  const copyText = async (value, node) => {
    try { await navigator.clipboard.writeText(value); status(node, 'Copied to clipboard.', 'info'); }
    catch { status(node, 'Copy was blocked by this browser. Select the text and copy it manually.', 'warn'); }
  };
  const downloadText = (filename, value) => {
    const blob = new Blob([value], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const parseDocx = async (file) => {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const view = new DataView(bytes.buffer);
    let eocd = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558); i--) {
      if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('This DOCX file could not be opened. Try saving it again or paste the resume text.');
    const entries = view.getUint16(eocd + 10, true);
    let offset = view.getUint32(eocd + 16, true);
    let xmlBytes = null;
    for (let i = 0; i < entries; i++) {
      if (view.getUint32(offset, true) !== 0x02014b50) break;
      const method = view.getUint16(offset + 10, true);
      const compressedSize = view.getUint32(offset + 20, true);
      const nameLength = view.getUint16(offset + 28, true);
      const extraLength = view.getUint16(offset + 30, true);
      const commentLength = view.getUint16(offset + 32, true);
      const localOffset = view.getUint32(offset + 42, true);
      const name = new TextDecoder().decode(bytes.slice(offset + 46, offset + 46 + nameLength));
      if (name === 'word/document.xml') {
        const localNameLength = view.getUint16(localOffset + 26, true);
        const localExtraLength = view.getUint16(localOffset + 28, true);
        const start = localOffset + 30 + localNameLength + localExtraLength;
        const compressed = bytes.slice(start, start + compressedSize);
        if (method === 0) xmlBytes = compressed;
        else if (method === 8 && typeof DecompressionStream !== 'undefined') {
          const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
          xmlBytes = new Uint8Array(await new Response(stream).arrayBuffer());
        } else throw new Error('This DOCX compression method is not supported in this browser. Paste the resume text instead.');
        break;
      }
      offset += 46 + nameLength + extraLength + commentLength;
    }
    if (!xmlBytes) throw new Error('The main document text was not found in this DOCX file.');
    const xml = new TextDecoder().decode(xmlBytes);
    const withBreaks = xml.replace(/<w:tab\b[^>]*\/>/g, '\t').replace(/<w:br\b[^>]*\/>/g, '\n').replace(/<\/w:tc>/g, '\t').replace(/<\/w:tr>/g, '\n').replace(/<\/w:p>/g, '\n');
    const text = withBreaks.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
    return clean(text.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n'), 24000);
  };
  const parsePdf = async (file) => {
    const pdfjs = await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.worker.mjs';
    const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), useWorkerFetch: false }).promise;
    if (doc.numPages > 10) throw new Error('For this first version, PDF files are limited to 10 pages. Paste only the relevant resume text to continue.');
    const pages = [];
    for (let pageNo = 1; pageNo <= doc.numPages; pageNo++) {
      const page = await doc.getPage(pageNo);
      const content = await page.getTextContent();
      pages.push(content.items.map(item => item.str || '').join(' '));
    }
    const result = clean(pages.join('\n\n'), 24000);
    if (result.replace(/\s/g, '').length < 40) throw new Error('No selectable text was found. This may be a scanned/image-only PDF; OCR is not included. Paste the resume text instead.');
    return result;
  };
  const extractFileText = async (file) => {
    if (!file) return '';
    if (file.size > 5 * 1024 * 1024) throw new Error('Please use a file smaller than 5 MB.');
    const name = file.name.toLowerCase();
    if (name.endsWith('.txt')) return clean(await file.text(), 24000);
    if (name.endsWith('.docx')) return parseDocx(file);
    if (name.endsWith('.pdf')) return parsePdf(file);
    throw new Error('Please select a PDF, DOCX or TXT file. Scanned PDFs and legacy DOC files are not supported in this version.');
  };
  const callAI = async (payload) => {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-ApplySaathi-Session': getSessionId() },
      cache: 'no-store',
      body: JSON.stringify(payload)
    });
    let data;
    try { data = await response.json(); } catch { data = {}; }
    if (!response.ok) throw new Error(data.message || 'The AI service is not available right now. Please try again later.');
    return data.result;
  };
  window.ApplySaathi = { clean, getProfile, setProfile, clearSession, status, copyText, downloadText, extractFileText, callAI, escapeHTML };
})();
