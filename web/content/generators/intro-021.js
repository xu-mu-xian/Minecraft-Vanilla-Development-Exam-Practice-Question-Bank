import { commands_by_permission } from "./_lib/command_table.js";

export default function generateIntro021(rng) {
  const permission = rng.int(2, 3)
  const greater_permission = permission + 1
  const commands = commands_by_permission
  commands.level_2.push("/seed", "/version")
  const can_use = rng.pick(commands[`level_${permission}`])
  const cannot_use = rng.pick(commands[`level_${greater_permission}`])
  const answers = [1, 2, 3, 4].filter(x => x != permission)
  return {
    vars: { can_use, cannot_use, permission, greater_permission },
    options: [
      { text: String(permission), correct: true },
      ...answers.map((value) => ({ text: String(value), correct: false }))
    ]
  }
}