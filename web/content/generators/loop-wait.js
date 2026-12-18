/**
 * 示例生成器：随机选择等待间隔与输出次数，并让四个选项都跟着数据变化。
 * 只使用传入的 rng，不读取时间或调用 Math.random，保证相同种子得到相同结果。
 */
export default function generateLoopWait(rng) {
  const interval = rng.int(4, 20) * 5;
  const runs = rng.int(3, 9);
  const waits = runs - 1;

  const answer = interval * waits;
  const tooMany = interval * runs;
  const tooFew = interval * (runs - 2);
  const added = interval + runs;

  const values = [answer, tooMany, tooFew, added];
  if (values.some((value) => !Number.isInteger(value) || value <= 0) || new Set(values).size !== values.length) {
    throw new Error('loop-wait 生成了重复或非法的选项值');
  }

  return {
    vars: { interval, runs, waits, answer, tooMany, tooFew, added },
    options: [
      { text: '{{answer}}', correct: true },
      { text: '{{tooMany}}', correct: false },
      { text: '{{tooFew}}', correct: false },
      { text: '{{added}}', correct: false },
    ],
  };
}
