import assert from 'node:assert/strict'
import { classifyModule, isCategoryMiss } from '../src/services/moduleClassificationService.js'

const examples = [
  [
    "Forensische Linguistik",
    "Languages",
    1203
  ],
  [
    "Forensische Psychologie",
    "Brain",
    32
  ],
  [
    "Forensische Chemie",
    "FlaskConical",
    16
  ],
  [
    "Klinische Linguistik",
    "Languages",
    1203
  ],
  [
    "Forensic Linguistics",
    "Languages",
    1203
  ],
  [
    "Forensic Psychology",
    "Brain",
    32
  ],
  [
    "Clinical Linguistics",
    "Languages",
    1203
  ],
  [
    "Forensische Biologie",
    "Dna",
    1100
  ],
  [
    "Organische Chemie",
    "FlaskConical",
    1605
  ],
  [
    "Numerische Mathematik",
    "Calculator",
    2612
  ],
  [
    "Erneuerbare Energien",
    "Sun",
    2105
  ],
  [
    "Technische Informatik",
    "Cpu",
    1708
  ],
  [
    "Umweltrecht",
    "Scale",
    3308
  ],
  [
    "Medizinische Robotik",
    "Gauge",
    2207
  ],
  [
    "Nachhaltige Textilproduktion",
    "Leaf",
    23
  ],
  [
    "Sozialpsychologie",
    "Users",
    3207
  ]
]

for (const [name, icon, subjectCategory] of examples) {
  const result = classifyModule({ name })
  assert.equal(result.icon, icon, name)
  assert.equal(result.subjectCategory, subjectCategory, name)
}

for (const [name] of examples.slice(0, 8)) {
  const result = classifyModule({ name })
  assert.equal(result.source, 'wordListWeak', name)
  assert.equal(isCategoryMiss(result), true, name)
}
console.log(`${examples.length} Fachzuordnungen und 8 Nachberechnungsprüfungen bestanden.`)
