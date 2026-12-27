// Tipo y tamaño de una imagen según su contenido (no según el nombre ni el navegador).
export type ImageInfo = { mime: 'image/png' | 'image/jpeg' | 'image/webp'; ext: string; width: number; height: number }

export function imageInfo(b: Uint8Array): ImageInfo | null {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength)
  const ascii = (o: number, s: string) => [...s].every((c, i) => b[o + i] === c.charCodeAt(0))
  if (b.length > 24 && b[0] === 0x89 && ascii(1, 'PNG')) {
    return { mime: 'image/png', ext: 'png', width: v.getUint32(16), height: v.getUint32(20) }
  }
  if (b.length > 30 && ascii(0, 'RIFF') && ascii(8, 'WEBP')) {
    const base = { mime: 'image/webp' as const, ext: 'webp' }
    const u24 = (o: number) => b[o] | (b[o + 1] << 8) | (b[o + 2] << 16)
    if (ascii(12, 'VP8X')) return { ...base, width: u24(24) + 1, height: u24(27) + 1 }
    if (ascii(12, 'VP8L')) {
      const n = v.getUint32(21, true)
      return { ...base, width: (n & 0x3fff) + 1, height: ((n >> 14) & 0x3fff) + 1 }
    }
    if (ascii(12, 'VP8 ')) return { ...base, width: v.getUint16(26, true) & 0x3fff, height: v.getUint16(28, true) & 0x3fff }
    return null
  }
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    for (let o = 2; o + 9 < b.length; ) {
      if (b[o] !== 0xff) return null
      const marker = b[o + 1]
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { mime: 'image/jpeg', ext: 'jpg', width: v.getUint16(o + 7), height: v.getUint16(o + 5) }
      }
      o += 2 + v.getUint16(o + 2)
    }
  }
  return null
}
