import { describe, it, expect } from 'vitest'
import { getSemesterLabel } from './semester'

const on = (year, month, day = 15) => new Date(year, month - 1, day)

describe('getSemesterLabel', () => {
  it.each([
    [on(2024, 10, 1), 'WiSe 2024/25'],
    [on(2024, 12, 31), 'WiSe 2024/25'],
    [on(2025, 1, 1), 'WiSe 2024/25'],
    [on(2025, 3, 31), 'WiSe 2024/25'],
    [on(2025, 4, 1), 'SoSe 2025'],
    [on(2025, 9, 30), 'SoSe 2025'],
    [on(2099, 11), 'WiSe 2099/00'],
  ])('%s -> %s', (date, expected) => {
    expect(getSemesterLabel(date)).toBe(expected)
  })
})
