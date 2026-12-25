import { SERVER_PROPERTIES } from './_lib/server_properties.js';

function optionText(name, description) {
  return `\`${name}\` —— ${description}`;
}

export default function generateIntro020(rng) {
  const question = rng.pick(['正确', '错误']);
  const wantsCorrectStatement = question === '正确';

  // 每道题只出现四个不同的属性，答案项固定为其中随机的一个。
  const picked = rng.shuffle(SERVER_PROPERTIES).slice(0, 4);
  const answer = rng.pick(picked);
  const borrowPool = rng.shuffle(SERVER_PROPERTIES.filter((entry) => !picked.includes(entry)));
  let borrowIndex = 0;

  const statements = picked.map((entry) => {
    const isAnswer = entry === answer;
    // 问“正确”时只有答案项使用自身描述；问“错误”时只有答案项借用其他属性的描述。
    const useOwnDescription = wantsCorrectStatement ? isAnswer : !isAnswer;
    if (useOwnDescription) {
      return { entry, description: entry.description, usesOwnDescription: true };
    }
    const source = borrowPool[borrowIndex];
    borrowIndex += 1;
    return { entry, description: source.description, usesOwnDescription: false, source };
  });

  const explanationLines = statements.map((statement) => {
    const { entry, description, usesOwnDescription, source } = statement;
    if (usesOwnDescription) {
      return `- ${optionText(entry.name, description)}：说法正确。`;
    }
    return `- ${optionText(entry.name, description)}：说法错误。这段描述实际上是 \`${source.name}\` 的属性；\`${entry.name}\` 的正确解释是：${entry.description}`;
  });

  const explain = [
    `本题要求选出解释 **${question}** 的属性项。逐项判断如下：`,
    ...explanationLines,
    '',
    `因此，解释${question}的属性项是 \`${answer.name}\`。`,
  ].join('\n');

  return {
    vars: { question, explain },
    options: statements.map((statement) => ({
      text: optionText(statement.entry.name, statement.description),
      correct: statement.entry === answer,
    })),
  };
}
