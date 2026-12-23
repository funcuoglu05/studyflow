// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { getMe } from '../api/authService'
import { listModules } from '../api/modulesService'
import { listModuleTasks, listTasks } from '../api/tasksService'
import { PATHS, TASKS_MODULE_PARAM } from '../routes/paths'

vi.mock('../api/authService', () => ({ getMe: vi.fn() }))
vi.mock('../api/modulesService', () => ({ listModules: vi.fn() }))
vi.mock('../api/tasksService', () => ({ listTasks: vi.fn(), listModuleTasks: vi.fn() }))

const ANALYSIS = {
  id: '665f1f77bcf86cd799439011',
  name: 'Analysis',
  code: 'MAT-101',
  credits: 7.5,
  lecturer: 'Prof. Weber',
  icon: 'calculator',
  openTaskCount: 2,
}

async function renderModulesPage() {
  listModules.mockResolvedValue([ANALYSIS])
  listModuleTasks.mockResolvedValue([])
  listTasks.mockResolvedValue([])
  window.history.pushState({}, '', PATHS.MODULES)
  render(<App />)
  return within(await screen.findByRole('article'))
}

describe('Modulkarte', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getMe.mockResolvedValue({ name: 'Lea' })
  })

  afterEach(cleanup)

  it('fragt vor dem Löschen im gleichen Dialog wie bei Aufgaben nach ("Endgültig löschen")', async () => {
    const card = await renderModulesPage()

    fireEvent.click(card.getByRole('button', { name: 'Modul „Analysis“ löschen' }))

    const dialog = within(await screen.findByRole('dialog', { name: 'Modul löschen?' }))
    expect(dialog.getByText('„Analysis“ wird dauerhaft gelöscht. Zugehörige Aufgaben werden ebenfalls entfernt.')).toBeDefined()
    expect(document.activeElement).toBe(dialog.getByRole('button', { name: 'Abbrechen' }))
    expect(dialog.getByRole('button', { name: 'Endgültig löschen' }).className).toContain('bg-tone-red-bg')
    expect(dialog.queryByRole('button', { name: 'Löschen' })).toBeNull()
  })

  it('zeigt Name, "Kürzel • LP", Lehrperson und "x offen"', async () => {
    const card = await renderModulesPage()

    expect(card.getByRole('heading', { level: 2 }).textContent).toBe('Analysis')
    expect(card.getByText('MAT-101 • 7,5 LP')).toBeDefined()
    expect(card.getByText('Prof. Weber')).toBeDefined()
    expect(card.getByText('2 offen')).toBeDefined()
  })

  it('öffnet per Link (für Tastatur und Screenreader beschriftet) die Aufgaben des Moduls', async () => {
    const card = await renderModulesPage()
    const link = card.getByRole('link', { name: 'Aufgaben von Analysis anzeigen' })
    expect(link.getAttribute('href')).toBe(`${PATHS.TASKS}?${TASKS_MODULE_PARAM}=${ANALYSIS.id}`)

    fireEvent.click(link)

    const filter = await screen.findByRole('combobox', { name: 'Nach Modul filtern' })
    expect(filter.value).toBe(ANALYSIS.id)
    expect(window.location.pathname).toBe(PATHS.TASKS)
    await waitFor(() => expect(listModuleTasks).toHaveBeenCalledWith(ANALYSIS.id))
  })

  it.each([
    ['Stift', 'Modul „Analysis“ bearbeiten', 'Modul bearbeiten'],
    ['Mülleimer', 'Modul „Analysis“ löschen', 'Modul löschen?'],
  ])('%s öffnet den Dialog, aber nicht die Aufgaben', async (_icon, buttonName, dialogName) => {
    const card = await renderModulesPage()

    fireEvent.click(card.getByRole('button', { name: buttonName }))

    expect(await screen.findByRole('dialog', { name: dialogName })).toBeDefined()
    expect(window.location.pathname).toBe(PATHS.MODULES)
    expect(listModuleTasks).not.toHaveBeenCalled()
  })

  it('zeigt "Meine Module - <Semester>" als eine Überschrift', async () => {
    await renderModulesPage()

    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/^Meine Module - (WiSe \d{4}\/\d{2}|SoSe \d{4})$/)
  })
})
