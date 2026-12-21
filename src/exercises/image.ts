// Shrinks a picked photo for an added exercise (spec 008 FR-003, research R5). Re-encoding from
// pixels drops all metadata (location, camera, time), so none of it is shared.
import { IMAGE_MAX_CHARS } from './custom'

export const IMAGE_MAX_SIDE = 640
const QUALITIES = [0.8, 0.7, 0.6, 0.5]

/** Width and height scaled down so the longest side is at most `max` (never scaled up). */
export function fitSize(width: number, height: number, max = IMAGE_MAX_SIDE): [number, number] {
  const scale = Math.min(1, max / Math.max(width, height))
  return [Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale))]
}

/** The first encoding, from best quality down, that fits the size limit; null if none does. */
export function firstThatFits(
  encode: (quality: number) => string,
  maxChars = IMAGE_MAX_CHARS,
): string | null {
  for (const q of QUALITIES) {
    const url = encode(q)
    if (url.length <= maxChars) return url
  }
  return null
}

export type ShrinkResult =
  { ok: true; dataUrl: string } | { ok: false; reason: 'unreadable' | 'tooLarge' }

/** Decodes the photo (respecting its rotation), shrinks it and encodes it as a small JPEG. */
export async function shrinkImage(file: Blob): Promise<ShrinkResult> {
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    return { ok: false, reason: 'unreadable' }
  }
  const [w, h] = fitSize(bitmap.width, bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    bitmap.close()
    return { ok: false, reason: 'unreadable' }
  }
  // JPEG has no transparency: paint white first so transparent PNGs don't turn black.
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, w, h)
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  const dataUrl = firstThatFits((q) => canvas.toDataURL('image/jpeg', q))
  return dataUrl ? { ok: true, dataUrl } : { ok: false, reason: 'tooLarge' }
}
