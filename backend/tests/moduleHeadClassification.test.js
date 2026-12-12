import { describe, it, expect } from 'vitest'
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

describe('Fachlicher Schwerpunkt', () => {
  it.each(examples)('%s → %s', (name, icon, subjectCategory) => {
    expect(classifyModule({ name })).toMatchObject({ icon, subjectCategory })
  })
  it.each(examples.slice(0, 8))('%s bleibt bei konkurrierenden Treffern vorläufig', (name) => {
    const result = classifyModule({ name })
    expect(result.source).toBe('wordListWeak')
    expect(isCategoryMiss(result)).toBe(true)
  })
})
