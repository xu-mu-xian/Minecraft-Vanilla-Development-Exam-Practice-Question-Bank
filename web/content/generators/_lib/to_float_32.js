export function toFloat32String(x) {
  const f = Math.fround(x)
  if (!Number.isFinite(f)) return String(f)
  for (let p = 1; p <= 9; p++) {
    const s = f.toPrecision(p)
    if (Math.fround(parseFloat(s)) === f) {
      return String(parseFloat(s))
    }
  }
  return String(f)
}