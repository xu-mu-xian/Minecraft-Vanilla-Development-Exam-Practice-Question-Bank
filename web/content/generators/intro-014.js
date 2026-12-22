import { vanilla_tags } from "./_lib/tags_table.js";

export default function generateIntro014(rng) {
  const tag = rng.pick(vanilla_tags)
  const path = tag.path
  const type = tag.type
  const worldgen_type = type.slice(0, 8) == "worldgen" ? type.slice(9) : ""
  const namespace = tag.namespace
  const name = tag.name
  const correct_answer = tag.id
  const wrong_pool = [
    namespace + ":" + name,
    namespace + ":" + type + ":" + name,
    "#" + namespace + ":" + type + ":" + name,
    namespace + ":" + type + "/" + name,
    "#" + namespace + ":" + type + "/" + name
  ]
  if (worldgen_type != "") {
    wrong_pool.push(namespace + ":" + worldgen_type + ":" + name)
    wrong_pool.push("#" + namespace + ":" + worldgen_type + ":" + name)
    wrong_pool.push(namespace + ":" + worldgen_type + "/" + name)
    wrong_pool.push("#" + namespace + ":" + worldgen_type + "/" + name)
  }
  const wrong_answers = rng.shuffle(wrong_pool.filter((answer) => answer !== correct_answer)).slice(0, 3)
  return {
    vars: { path, type },
    options: [
      { text: "`" + correct_answer + "`", correct: true },
      ...wrong_answers.map((value) => ({ text: "`" + value + "`", correct: false }))
    ]
  }
}