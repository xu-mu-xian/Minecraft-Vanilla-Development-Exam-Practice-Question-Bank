// 7×7 区块加载等级题。题干图和题解图都由这一轮的随机数据生成。
export const GRID_SIZE = 7;
export const CLUE_COUNT = 4;

const CELL_SIZE = 100;
const SVG_SIZE = GRID_SIZE * CELL_SIZE;
const CLUE_LEVELS = [29, 30, 31];

function distance(a, b) {
  return Math.max(Math.abs(a.row - b.row), Math.abs(a.col - b.col));
}

/** 按「已知等级 + 切比雪夫距离」计算每个区块的加载等级，重叠时取较小值。 */
export function computeLoadLevels(clues) {
  const levels = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(Infinity));
  for (const clue of clues) {
    for (let row = 0; row < GRID_SIZE; row += 1) {
      for (let col = 0; col < GRID_SIZE; col += 1) {
        const candidate = clue.level + Math.max(Math.abs(row - clue.row), Math.abs(col - clue.col));
        if (candidate < levels[row][col]) levels[row][col] = candidate;
      }
    }
  }
  return levels;
}

function pickCells(rng) {
  const cells = [];
  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) cells.push({ row, col });
  }

  const target = rng.pick(cells);
  // 已知区块彼此至少隔一格（切比雪夫距离 >= 2），低等级区块就不会把高等级已知区块“压低”，
  // 保证图上所有已知加载等级彼此相容；A 也与已知区块保持至少一格距离，避免过于显然。
  let picked = [];
  for (let attempt = 0; attempt < 20 && picked.length < CLUE_COUNT; attempt += 1) {
    const candidates = rng.shuffle(cells.filter((cell) => distance(cell, target) >= 2));
    picked = [];
    for (const cell of candidates) {
      if (picked.length === CLUE_COUNT) break;
      if (picked.every((other) => distance(cell, other) >= 2)) picked.push(cell);
    }
  }
  if (picked.length < CLUE_COUNT) {
    picked = rng.shuffle(cells.filter((cell) => distance(cell, target) >= 2)).slice(0, CLUE_COUNT);
  }

  // 保证图中至少出现 29、30、31 三种等级，第四条随机重复其中一个。
  const levels = rng.shuffle([...CLUE_LEVELS, rng.pick(CLUE_LEVELS)]);
  const clues = picked.map((cell, index) => ({ ...cell, level: levels[index] }));
  return { target, clues };
}

function buildSvg({ target, clues, levels, solved }) {
  const clueMap = new Map(clues.map((clue) => [`${clue.row},${clue.col}`, clue.level]));
  const cells = [];
  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const x = col * CELL_SIZE;
      const y = row * CELL_SIZE;
      const isTarget = row === target.row && col === target.col;
      const clueLevel = clueMap.get(`${row},${col}`);
      let fill = '#fffdf8';
      if (isTarget) fill = '#245741';
      else if (clueLevel !== undefined) fill = solved ? '#e6f0dc' : '#f3f8eb';

      let text = '';
      if (solved) {
        if (isTarget) {
          text += `<text x="${x + 14}" y="${y + 24}" fill="#d7e9de" font-size="16" font-weight="700">A</text>`;
          text += `<text x="${x + CELL_SIZE / 2}" y="${y + CELL_SIZE / 2 + 4}" fill="#ffffff" font-size="34" font-weight="700">${levels[row][col]}</text>`;
        } else {
          text += `<text x="${x + CELL_SIZE / 2}" y="${y + CELL_SIZE / 2 + 4}" fill="#2e493c" font-size="32">${levels[row][col]}</text>`;
        }
      } else if (isTarget) {
        text += `<text x="${x + CELL_SIZE / 2}" y="${y + CELL_SIZE / 2 + 4}" fill="#ffffff" font-size="44" font-weight="700">A</text>`;
      } else if (clueLevel !== undefined) {
        text += `<text x="${x + CELL_SIZE / 2}" y="${y + CELL_SIZE / 2 + 4}" fill="#224638" font-size="40" font-weight="600">${clueLevel}</text>`;
      }

      const level = solved ? levels[row][col] : (clueLevel ?? '');
      cells.push(
        `<g data-cell="${row},${col}" data-level="${level}"${isTarget ? ' data-target="true"' : ''}>`
        + `<rect x="${x}" y="${y}" width="${CELL_SIZE}" height="${CELL_SIZE}" fill="${fill}"/>${text}</g>`,
      );
    }
  }

  const lines = [];
  for (let index = 1; index < GRID_SIZE; index += 1) {
    const position = index * CELL_SIZE;
    lines.push(`<line x1="${position}" y1="0" x2="${position}" y2="${SVG_SIZE}"/>`);
    lines.push(`<line x1="0" y1="${position}" x2="${SVG_SIZE}" y2="${position}"/>`);
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${SVG_SIZE}" height="${SVG_SIZE}" viewBox="0 0 ${SVG_SIZE} ${SVG_SIZE}">`,
    `<rect width="${SVG_SIZE}" height="${SVG_SIZE}" fill="#fffdf8"/>`,
    '<g font-family="Georgia, \'Times New Roman\', \'Noto Serif SC\', serif" text-anchor="middle" dominant-baseline="central">',
    ...cells,
    '</g>',
    `<g stroke="#224638" stroke-width="2.5">${lines.join('')}</g>`,
    `<rect x="1.5" y="1.5" width="${SVG_SIZE - 3}" height="${SVG_SIZE - 3}" rx="10" fill="none" stroke="#224638" stroke-width="3"/>`,
    '</svg>',
  ].join('');
}

function svgDataUrl(svg) {
  const encoded = encodeURIComponent(svg).replace(/[()]/g, (character) => (
    `%${character.charCodeAt(0).toString(16).toUpperCase()}`
  ));
  return `data:image/svg+xml;charset=utf-8,${encoded}`;
}

function buildExplanation(round) {
  const { target, clues, answer } = round;
  const ordered = [...clues].sort((a, b) => a.level - b.level || a.row - b.row || a.col - b.col);
  const lines = ordered.map((clue) => {
    const colDistance = Math.abs(clue.col - target.col);
    const rowDistance = Math.abs(clue.row - target.row);
    const distanceValue = Math.max(colDistance, rowDistance);
    return `- 第 ${clue.row + 1} 行第 ${clue.col + 1} 列已知加载等级为 ${clue.level}：与 A 的横向距离为 ${colDistance}，纵向距离为 ${rowDistance}，切比雪夫距离为 ${distanceValue}，候选加载等级为 ${clue.level} + ${distanceValue} = ${clue.level + distanceValue}。`;
  });
  const terms = ordered.map((clue) => (
    `${clue.level}+\\max(${Math.abs(clue.col - target.col)},${Math.abs(clue.row - target.row)})`
  ));
  return [
    `在 7×7 的区块图中，行从上到下、列从左到右编号。区块 A 位于第 ${target.row + 1} 行第 ${target.col + 1} 列。在图上简单标一下数字即可，重叠部分取较小值；也可以对每个已知区块按切比雪夫距离计算候选等级并取最小值：`,
    '',
    ...lines,
    '',
    `$$L_A=\\min(${terms.join(',\\;')})=${answer}$$`,
    '',
    `题解图给出了全部区块的加载等级；区块 A 的加载等级为 ${answer}。`,
  ].join('\n');
}

export default function generateIntro012(rng) {
  const { target, clues } = pickCells(rng);
  const levels = computeLoadLevels(clues);
  const answer = levels[target.row][target.col];
  const round = { target, clues, levels, answer };
  const distractors = rng.shuffle([answer - 2, answer - 1, answer + 1, answer + 2]).slice(0, 3);
  const options = [
    { text: String(answer), correct: true },
    ...distractors.map((value) => ({ text: String(value), correct: false })),
  ];

  return {
    vars: {
      questionImage: `![加载等级题图](${svgDataUrl(buildSvg({ ...round, solved: false }))})`,
      answerImage: `![加载等级题解图](${svgDataUrl(buildSvg({ ...round, solved: true }))})`,
      explanation: buildExplanation(round),
    },
    options,
  };
}
