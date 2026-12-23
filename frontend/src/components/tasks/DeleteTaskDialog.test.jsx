// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import DeleteTaskDialog from './DeleteTaskDialog'

const TASK = { id: 't1', title: 'Übungsblatt 2' }

function renderDialog(onConfirm = vi.fn(async () => {})) {
  const onClose = vi.fn()
  render(<DeleteTaskDialog task={TASK} onConfirm={onConfirm} onClose={onClose} />)
  return { onConfirm, onClose, dialog: screen.getByRole('dialog', { name: 'Aufgabe löschen?' }) }
}

describe('DeleteTaskDialog', () => {
  afterEach(cleanup)

  it('zeigt Überschrift, Text und die Buttons "Abbrechen" und "Endgültig löschen" ohne Trennlinie', () => {
    const { dialog } = renderDialog()

    expect(dialog.getAttribute('aria-describedby')).toBeTruthy()
    expect(screen.getByText('„Übungsblatt 2“ wird aus allen Aufgabenansichten gelöscht.')).toBeDefined()
    const cancel = screen.getByRole('button', { name: 'Abbrechen' })
    const confirm = screen.getByRole('button', { name: 'Endgültig löschen' })
    expect(confirm.className).toContain('bg-tone-red-bg')
    expect(confirm.className).toContain('text-tone-red')
    expect(cancel.parentElement.parentElement.className).not.toContain('border-t')
    expect(screen.getByRole('button', { name: 'Dialog schließen' }).className).toContain('bg-white')
  })

  it('setzt den Fokus zuerst auf "Abbrechen" und schließt mit Esc', () => {
    const { onClose, dialog } = renderDialog()

    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Abbrechen' }))
    fireEvent.keyDown(dialog, { key: 'Escape' })

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('zeigt während des Löschens "Wird gelöscht…" und schließt danach', async () => {
    let finish
    const { onClose } = renderDialog(vi.fn(() => new Promise((resolve) => (finish = resolve))))

    fireEvent.click(screen.getByRole('button', { name: 'Endgültig löschen' }))

    expect(screen.getByRole('button', { name: 'Wird gelöscht…' }).disabled).toBe(true)
    finish()
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
  })

  it('zeigt eine Fehlermeldung im Dialog und bleibt offen', async () => {
    const { onClose } = renderDialog(vi.fn(async () => Promise.reject(new Error('Der Server ist nicht erreichbar.'))))

    fireEvent.click(screen.getByRole('button', { name: 'Endgültig löschen' }))

    expect((await screen.findByRole('alert')).textContent).toBe('Der Server ist nicht erreichbar.')
    expect(onClose).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Endgültig löschen' }).disabled).toBe(false)
  })
})
