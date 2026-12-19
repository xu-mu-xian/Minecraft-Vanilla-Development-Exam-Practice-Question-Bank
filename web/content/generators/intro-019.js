const TPS_VALUES = [1, 2, 4, 5, 8, 10, 20, 25, 40, 50];

export default function generateIntro019(rng) {
  const tps = rng.pick(TPS_VALUES);
  const seconds = rng.int(2, 12);
  const tickSpeed = rng.int(2, 20);
  const ticks = tps * seconds;
  const perTick = tickSpeed * 24;
  const answer = ticks * tickSpeed * 24;

  // 只保留候选数值本身
  const pool = [
    ticks * tickSpeed,
    tps * tickSpeed * seconds,
    tps * tickSpeed * 24,
    seconds * tickSpeed * 24,
    tickSpeed * 24,
    tps,
    tickSpeed,
    tickSpeed * 256,
    "无法确定",
    ticks * tickSpeed * 32,
    ticks * tickSpeed * 64
  ];

  // 去掉和正确答案相同、非正数或重复的候选
  const unique = new Set();
  for (const value of pool) {
    const valid =
      typeof value === 'number'
        ? value > 0
        : typeof value === 'string' && value.trim() !== '';
    if (valid && value !== answer) unique.add(value);
  }
  const candidates = [...unique];
  if (candidates.length < 3) throw new Error('干扰项不足 3 个');

  // 每次只抽 3 个错误选项
  const chosen = rng.shuffle(candidates).slice(0, 3);

  return {
    vars: {
      tps, seconds, tickSpeed, ticks, perTick, answer,
    },
    options: [
      { text: String(answer), correct: true },
      ...chosen.map((value) => ({ text: String(value), correct: false })),
    ],
  };
}