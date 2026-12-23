export type CreativeAsset = { id: string; url: string; filename: string; mimeType: string; filesize: number }
export const creativeMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'application/pdf']
export const creativeAccept = '.jpg,.jpeg,.png,.webp,.gif,.mp4,.pdf'
export const maxCreativeSize = 20 * 1024 * 1024

export function creativeFileError(file: { size: number; type: string }): string | null {
  if (!Number.isSafeInteger(file.size) || file.size <= 0) return 'Choose a nonempty creative file.'
  if (file.size > maxCreativeSize) return 'Choose a file smaller than 20 MB.'
  if (!creativeMimeTypes.includes(file.type)) return 'Use JPG, PNG, WebP, GIF, MP4, or PDF.'
  return null
}

export function creativeBytesMatch(data: Uint8Array, type: string): boolean {
  const text = (start: number, end: number) => String.fromCharCode(...data.subarray(start, end))
  if (type === 'image/jpeg') return data[0] === 255 && data[1] === 216 && data[2] === 255
  if (type === 'image/png') return [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => data[index] === byte)
  if (type === 'image/gif') return ['GIF87a', 'GIF89a'].includes(text(0, 6))
  if (type === 'image/webp') return text(0, 4) === 'RIFF' && text(8, 12) === 'WEBP'
  if (type === 'application/pdf') return text(0, 5) === '%PDF-'
  return type === 'video/mp4' && data.length >= 16 && text(4, 8) === 'ftyp'
    && ['isom', 'iso2', 'mp41', 'mp42', 'avc1', 'M4V ', 'dash', 'MSNV'].includes(text(8, 12))
}

export function creativeId(value: unknown): string | null {
  const id = value && typeof value === 'object' && 'id' in value ? value.id : value
  return typeof id === 'string' && id.trim().length > 0 && id.length <= 200 ? id : null
}

