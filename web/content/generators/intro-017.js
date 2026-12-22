import { commands_by_permission } from "./_lib/command_table.js";

export default function generateIntro017(rng) {
  const question = rng.pick(["低", "高"])
  const permissions = [0, 2, 3, 4]
  const min_candidate = rng.pick([0, 2, 3])
  const max_candidate = rng.pick([2, 3, 4])
  const greater_candidates = permissions.filter(x => x > min_candidate)
  const lower_candidates = permissions.filter(x => x < max_candidate)
  const correct_answer = question === "低" ? rng.pick(commands_by_permission[`level_${min_candidate}`]) : rng.pick(commands_by_permission[`level_${max_candidate}`])
  const wrong_pool = question === "低" ? greater_candidates
    .flatMap(level => commands_by_permission[`level_${level}`])
    .filter(c => c !== correct_answer)
    : lower_candidates
    .flatMap(level => commands_by_permission[`level_${level}`])
    .filter(c => c !== correct_answer);
  const unique_pool = [...new Set(wrong_pool)];
  if (unique_pool.length < 3) {
    throw new Error("候选错误答案不足 3 个");
  }
  const wrong_answers = [];
  const remaining = [...unique_pool];
  for (let i = 0; i < 3; i++) {
    const cmd = rng.pick(remaining);
    wrong_answers.push(cmd);
    remaining.splice(remaining.indexOf(cmd), 1);
  }
  const options = [
    { text: "`" + correct_answer + "`", correct: true },
    { text: "`" + wrong_answers[0] + "`", correct: false },
    { text: "`" + wrong_answers[1] + "`", correct: false },
    { text: "`" + wrong_answers[2] + "`", correct: false }
  ]
  return {
    vars: { question },
    options
  }
}