import { describe, it, expect } from 'vitest'
import * as lucideIcons from 'lucide-react'
// Die Icon-Namen kommen aus dem Backend: Jeder muss hier eine Komponente haben.
import subjectIcons from '../../../backend/src/data/subjectIcons.json'
import iconCandidates from '../../../backend/src/data/iconCandidates.json'
import { MODULE_ICONS, NEUTRAL_ICON } from './moduleIconMap'

// Eigene Icons, die es in lucide-react nicht gibt
const CUSTOM_ICONS = ['ProgressBars']
const backendIcons = [
  ...new Set([
    ...Object.values(subjectIcons).flatMap((level) => Object.values(level).map(({ icon }) => icon)),
    ...Object.values(iconCandidates.extraIcons).flat(),
  ]),
]

describe('MODULE_ICONS', () => {
  it('enthält jedes Icon, das das Backend vergeben kann', () => {
    expect(backendIcons.filter((icon) => !MODULE_ICONS[icon])).toEqual([])
  })

  it('verwendet nur existierende lucide-react-Icons (außer eigenen)', () => {
    const missing = Object.keys(MODULE_ICONS).filter((name) => !CUSTOM_ICONS.includes(name) && !lucideIcons[name])
    expect(missing).toEqual([])
    expect(Object.entries(MODULE_ICONS).filter(([name, icon]) => !CUSTOM_ICONS.includes(name) && icon !== lucideIcons[name])).toEqual([])
  })

  it('enthält nur Icons, die das Backend auch vergibt, und das neutrale Studien-Icon', () => {
    expect(Object.keys(MODULE_ICONS).sort()).toEqual([...new Set([...backendIcons, NEUTRAL_ICON])].sort())
  })
})
