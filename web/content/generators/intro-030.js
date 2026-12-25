export default function generateIntro030(rng) {
  const xp = rng.int(-500, 500)
  const yp = rng.int(-64, 319)
  const zp = rng.int(-500, 500)
  const distance = rng.int(5, 32)
  const xc = Math.floor(xp / 16)
  const zc = Math.floor(zp / 16)

  function randomPointChebyshevLE(x0, y0, r) {
    if (!Number.isInteger(r) || r < 1) throw new Error('r 必须是正整数');
    const dx = rng.int(-r, r);
    const dz = rng.int(-r, r);
    return [x0 + dx, y0 + dz];
  }

  function randomPointChebyshevOC(x0, y0, a, b) {
    if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b <= a) {
      throw new Error('需要整数 0 <= a < b');
    }
    const dMin = a + 1;
    const dMax = b;
    const total = 4 * (b - a) * (a + b + 1);
    const roll = rng.int(0, total - 1);
    let lo = dMin, hi = dMax;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (4 * (mid - dMin + 1) * (mid + dMin) > roll) hi = mid;
      else lo = mid + 1;
    }
    const d = lo;
    const prevCum = d === dMin ? 0 : 4 * (d - dMin) * (d + dMin - 1);
    const k = roll - prevCum;
    const side = Math.floor(k / (2 * d));
    const t = k % (2 * d);
    switch (side) {
      case 0: return [x0 - d + t,     y0 + d];
      case 1: return [x0 + d,         y0 + d - t];
      case 2: return [x0 - d + 1 + t, y0 - d];
      default: return [x0 - d, y0 - d + t];
    }
  }

  function ChebyshevDistance(x1, y1, x2, y2) {
    return Math.max(Math.abs(x1 - x2), Math.abs(y1 - y2))
  }

  const correct_answer = { pos: randomPointChebyshevLE(xc, zc, distance) }
  correct_answer.distance = ChebyshevDistance(correct_answer.pos[0], correct_answer.pos[1], xc, zc)
  correct_answer.correct = true
  const answers = [correct_answer]
  while (answers.length < 4) {
    const candidate = randomPointChebyshevOC(xc, zc, distance, 50)
    const is_duplicate = answers.some(
      answer => answer.pos[0] === candidate[0] && answer.pos[1] === candidate[1]
    );
    if (is_duplicate) continue;
    const candidate_distance = ChebyshevDistance(candidate[0], candidate[1], xc, zc)
    answers.push({ pos: candidate, distance: candidate_distance, correct: false })
  }

  const confused_answers = rng.shuffle(answers)

  const options = confused_answers.map(option => ({
    text: `$[${option.pos[0]},${option.pos[1]}]$`,
    correct: option.correct,
  }))

  const formatTerm = (value, pivot) => `${value}${pivot < 0 ? '+' : '-'}${Math.abs(pivot)}`
  const explains = confused_answers.map((option, index) => {
    const label = String.fromCharCode(65 + index)
    const xTerm = formatTerm(option.pos[0], xc)
    const zTerm = formatTerm(option.pos[1], zc)
    return `$$\nd_\\infty(P,${label})=\\max(\\left|${xTerm}\\right|,\\left|${zTerm}\\right|)=${option.distance}\n$$`
  }).join('\n\n')

  return {
    vars: { xp, yp, zp, xc, zc, distance, explains },
    options
  }
}
