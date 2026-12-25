const LOWER = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m", "n"];
const UPPER = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N"];
const LABELS = ["A", "B", "C", "D"];

function lowerPath(rng) {
  const n = rng.int(1, 3);
  const segs = [];
  for (let i = 0; i < n; i++) segs.push(rng.pick(LOWER));
  return segs.join("/");
}

/* ---------- 合法 ID（不需要原因） ---------- */
function buildLegal(rng) {
  let id;
  switch (rng.int(1, 6)) {
    case 1: id = lowerPath(rng); break;                                     // 无冒号
    case 2: id = `${rng.pick(LOWER)}:${lowerPath(rng)}`; break;             // 正常
    case 3: id = rng.next() < 0.3 ? ":" : `:${lowerPath(rng)}`; break;      // 空命名空间
    case 4: id = `${rng.pick(LOWER)}:`; break;                              // 空路径
    case 5: id = `${rng.pick(LOWER)}:${rng.pick(LOWER)}/`; break;           // 最内层空
    case 6: id = `${rng.pick(LOWER)}:${rng.pick(LOWER)}/${rng.pick(LOWER)}/`; break;
  }
  return { id, legal: true };
}

/* ---------- 非法 ID（带原因） ---------- */
function buildIllegal(rng) {
  switch (rng.int(1, 4)) {
    case 1:
      return { id: `${rng.pick(UPPER)}:${lowerPath(rng)}`, legal: false,
               reason: "命名空间中出现了大写字母" };
    case 2:
      return { id: `${rng.pick(LOWER)}:${rng.pick(UPPER)}`, legal: false,
               reason: "路径中出现了大写字母" };
    case 3:
      return { id: `${rng.pick(LOWER)}:${rng.pick(LOWER)}:${rng.pick(LOWER)}`, legal: false,
               reason: "出现了多个冒号" };
    case 4:
      return { id: `${rng.pick(LOWER)}/${rng.pick(LOWER)}:${rng.pick(LOWER)}`, legal: false,
               reason: "冒号前的命名空间中出现了斜杠" };
  }
}

/* ---------- 出题 ---------- */
export default function generateIntro001(rng) {
  const askLegal = rng.next() < 0.5;
  const correct = askLegal ? buildLegal(rng) : buildIllegal(rng);

  const seen = new Set([correct.id]);
  const distractors = [];
  let guard = 0;
  while (distractors.length < 3 && guard++ < 100) {
    const d = askLegal ? buildIllegal(rng) : buildLegal(rng);
    if (seen.has(d.id)) continue;
    seen.add(d.id);
    distractors.push(d);
  }
  if (distractors.length < 3) throw new Error("干扰项不足 3 个");

  const items = rng.shuffle([
    { ...correct, correct: true },
    ...distractors.map((d) => ({ ...d, correct: false })),
  ]);

  const vars = { question: askLegal ? "有效" : "无效" };
  const options = [];
  const lines = [];
  let correctLabel = "";

  items.forEach((item, i) => {
    const label = LABELS[i];
    options.push({ text: item.id, correct: item.correct });
    if (item.correct) correctLabel = label;
    if (!item.legal) {
      lines.push(`${item.reason}，故 ${label} 项错误。`);
    }
  });

  vars.explanation = lines.join("");
  vars.correctLabel = correctLabel;

  return { vars, options };
}