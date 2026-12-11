// Client-side attachment preparation.
//
// Documents are parsed HERE (in the browser): the server only receives the
// extracted plain text, never the original file. Images are validated and,
// when large, downscaled/re-encoded on a canvas before upload. Everything is
// additionally re-validated on the server.

export interface PreparedAttachment {
  kind: 'image' | 'document'
  name: string
  mime: string
  sizeBytes: number
  dataUrl?: string
  text?: string
  truncated?: boolean
}

export const MAX_DOC_TEXT_CHARS = 60_000
const MAX_DOC_FILE_BYTES = 10 * 1024 * 1024
const MAX_PDF_FILE_BYTES = 15 * 1024 * 1024
const MAX_IMAGE_FILE_BYTES = 8 * 1024 * 1024
const IMAGE_KEEP_BYTES = Math.floor(1.8 * 1024 * 1024)
const IMAGE_MAX_DIMENSION = 1568

const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
export const IMAGE_ACCEPT = 'image/png,image/jpeg,image/webp,image/gif'

export const DOC_EXTENSIONS = [
  'pdf', 'txt', 'md', 'csv', 'json', 'xml', 'html', 'htm', 'rtf', 'log',
  'docx', 'xlsx', 'xls', 'pptx', 'odt', 'ods', 'odp',
] as const
export const DOC_ACCEPT = DOC_EXTENSIONS.map((e) => `.${e}`).join(',')

export function extOf(name: string): string {
  const parts = String(name || '').split('.')
  return parts.length > 1 ? (parts.pop() || '').toLowerCase() : ''
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`
}

function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Dosya okunamadı.'))
    reader.readAsDataURL(file)
  })
}

function loadImageElement(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Görsel okunamadı.'))
    }
    img.src = url
  })
}

async function canvasToJpegDataUrl(img: HTMLImageElement): Promise<{ dataUrl: string; sizeBytes: number }> {
  const scale = Math.min(1, IMAGE_MAX_DIMENSION / Math.max(img.naturalWidth || 1, img.naturalHeight || 1))
  const width = Math.max(1, Math.round((img.naturalWidth || 1) * scale))
  const height = Math.max(1, Math.round((img.naturalHeight || 1) * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Görsel hazırlanamadı.')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)
  ctx.drawImage(img, 0, 0, width, height)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
  if (!blob) throw new Error('Görsel hazırlanamadı.')
  return { dataUrl: await readAsDataUrl(blob), sizeBytes: blob.size }
}

async function prepareImage(file: File): Promise<PreparedAttachment> {
  if (file.size > MAX_IMAGE_FILE_BYTES) {
    throw new Error(`“${file.name}” çok büyük. En fazla ${formatBytes(MAX_IMAGE_FILE_BYTES)} boyutunda görsel ekleyebilirsiniz.`)
  }
  const mime = file.type === 'image/jpg' ? 'image/jpeg' : file.type
  if (!IMAGE_TYPES.has(mime)) {
    throw new Error('Yalnızca JPEG, PNG, WebP veya GIF görselleri desteklenir.')
  }
  if (file.size <= IMAGE_KEEP_BYTES && mime !== 'image/gif') {
    return { kind: 'image', name: file.name, mime, sizeBytes: file.size, dataUrl: await readAsDataUrl(file) }
  }
  const img = await loadImageElement(file)
  try {
    const converted = await canvasToJpegDataUrl(img)
    return { kind: 'image', name: file.name, mime: 'image/jpeg', sizeBytes: converted.sizeBytes, dataUrl: converted.dataUrl }
  } finally {
    // Object URL is revoked by loadImageElement error path only; the img keeps its own reference.
  }
}

function stripTags(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

async function extractPdfText(file: File): Promise<string> {
  const pdfjs = await import('pdfjs-dist')
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()
  const data = await file.arrayBuffer()
  const doc = await pdfjs.getDocument({ data }).promise
  const pages: string[] = []
  const pageCount = Math.min(doc.numPages, 200)
  for (let i = 1; i <= pageCount; i++) {
    const page = await doc.getPage(i)
    const content = await page.getTextContent()
    const parts: string[] = []
    for (const item of content.items) {
      const text = 'str' in item ? String(item.str || '') : ''
      if (text) parts.push(text)
      if ('hasEOL' in item && item.hasEOL) parts.push('\n')
    }
    pages.push(parts.join(' '))
  }
  return pages.join('\n\n')
}

async function extractDocxText(file: File): Promise<string> {
  const mammoth = (await import('mammoth')).default
  const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() })
  return result.value || ''
}

async function extractSpreadsheetText(file: File): Promise<string> {
  const XLSX = await import('xlsx')
  const data = new Uint8Array(await file.arrayBuffer())
  const workbook = XLSX.read(data, { type: 'array' })
  const chunks: string[] = []
  for (const name of workbook.SheetNames.slice(0, 5)) {
    const sheet = workbook.Sheets[name]
    if (!sheet) continue
    chunks.push(`--- Sayfa: ${name} ---`)
    chunks.push(XLSX.utils.sheet_to_csv(sheet))
  }
  return chunks.join('\n\n')
}

async function extractZipXmlText(file: File, mode: 'pptx' | 'odf'): Promise<string> {
  const JSZip = (await import('jszip')).default
  const zip = await JSZip.loadAsync(await file.arrayBuffer())
  const chunks: string[] = []
  if (mode === 'pptx') {
    const slideNames = Object.keys(zip.files)
      .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
      .sort((a, b) => {
        const na = Number(/slide(\d+)/.exec(a)?.[1] || 0)
        const nb = Number(/slide(\d+)/.exec(b)?.[1] || 0)
        return na - nb
      })
    for (let i = 0; i < slideNames.length; i++) {
      const xml = await zip.files[slideNames[i]].async('string')
      const texts = [...xml.matchAll(/<a:t>([\s\S]*?)<\/a:t>/g)].map((m) => stripTags(m[1]))
      chunks.push(`--- Slayt ${i + 1} ---\n${texts.join(' ').trim()}`)
    }
  } else {
    const target = zip.file('content.xml')
    if (target) {
      const xml = await target.async('string')
      const paragraphs = [...xml.matchAll(/<text:p[^>]*>([\s\S]*?)<\/text:p>/g)].map((m) => stripTags(m[1]))
      chunks.push(paragraphs.join('\n'))
    }
  }
  return chunks.join('\n\n')
}

function extractRtfText(raw: string): string {
  return raw
    .replace(/\{\\\*\Cyrillic[\s\S]*?\}/g, ' ')
    .replace(/\\par[d]?\s?/g, '\n')
    .replace(/\\'[0-9a-fA-F]{2}/g, ' ')
    .replace(/\\[a-zA-Z]+-?\d*\s?/g, '')
    .replace(/[{}]/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export async function extractDocumentText(file: File): Promise<{ text: string; truncated: boolean }> {
  const ext = extOf(file.name)
  let text = ''
  switch (ext) {
    case 'pdf':
      text = await extractPdfText(file)
      break
    case 'docx':
      text = await extractDocxText(file)
      break
    case 'xlsx':
    case 'xls':
      text = await extractSpreadsheetText(file)
      break
    case 'pptx':
      text = await extractZipXmlText(file, 'pptx')
      break
    case 'odt':
    case 'ods':
    case 'odp':
      text = await extractZipXmlText(file, 'odf')
      break
    case 'rtf':
      text = extractRtfText(await file.text())
      break
    case 'html':
    case 'htm':
      text = stripTags(await file.text())
      break
    default:
      text = await file.text()
      break
  }
  const clean = text.replace(/\s+\n/g, '\n').trim()
  if (!clean) {
    throw new Error(
      ext === 'pdf'
        ? 'Bu PDF’ten metin çıkarılamadı. Taranmış (görsel) PDF olabilir; metin katmanlı bir sürüm deneyin.'
        : 'Bu belgeden metin çıkarılamadı. Belge boş olabilir.',
    )
  }
  const truncated = clean.length > MAX_DOC_TEXT_CHARS
  return { text: truncated ? clean.slice(0, MAX_DOC_TEXT_CHARS) : clean, truncated }
}

export async function prepareAttachmentFile(file: File): Promise<PreparedAttachment> {
  const ext = extOf(file.name)
  const isImage = file.type.startsWith('image/') || ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext)
  if (isImage) {
    if (ext === 'heic' || ext === 'heif' || file.type === 'image/heic' || file.type === 'image/heif') {
      throw new Error('HEIC/HEIF görselleri tarayıcıda açılamıyor. JPEG veya PNG olarak kaydedip tekrar deneyin.')
    }
    return prepareImage(file)
  }
  if (!(DOC_EXTENSIONS as readonly string[]).includes(ext)) {
    throw new Error(`“${file.name}” desteklenmiyor. PDF, DOCX, XLSX, PPTX, TXT, CSV, JSON veya MD deneyin.`)
  }
  const maxBytes = ext === 'pdf' ? MAX_PDF_FILE_BYTES : MAX_DOC_FILE_BYTES
  if (file.size > maxBytes) {
    throw new Error(`“${file.name}” çok büyük. En fazla ${formatBytes(maxBytes)} boyutunda belge ekleyebilirsiniz.`)
  }
  const { text, truncated } = await extractDocumentText(file)
  return {
    kind: 'document',
    name: file.name,
    mime: file.type || 'text/plain',
    sizeBytes: new TextEncoder().encode(text).length,
    text,
    truncated,
  }
}
