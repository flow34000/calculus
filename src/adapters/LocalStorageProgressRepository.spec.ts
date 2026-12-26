import { beforeEach, describe, expect, it } from 'vite-plus/test'
import { EMPTY_PROGRESS, type Progress } from '../application/ports'
import { LocalStorageProgressRepository } from './LocalStorageProgressRepository'

const saved: Progress = {
  duration: 10,
  tested: true,
  records: { '9+2': { streak: 1, successDays: ['2026-12-26'], touched: true, lit: false } },
}

describe('sauvegarde locale', () => {
  beforeEach(() => localStorage.clear())

  it('part d’une progression vide', () => {
    expect(new LocalStorageProgressRepository(localStorage).load()).toEqual(EMPTY_PROGRESS)
  })

  it('relit ce qu’elle a écrit', () => {
    new LocalStorageProgressRepository(localStorage).save(saved)
    expect(new LocalStorageProgressRepository(localStorage).load()).toEqual(saved)
  })

  it('relit une sauvegarde d’avant le test de départ', () => {
    localStorage.setItem('calculus.progress', '{"version":1,"duration":5,"records":{}}')

    expect(new LocalStorageProgressRepository(localStorage).load().tested).toBe(false)
  })

  it.each([
    'pas du JSON',
    '{"version":99,"duration":5,"records":{}}',
    '{"version":1,"duration":7,"records":{}}',
    '{"version":1,"duration":5,"records":{"9+2":{"streak":"3"}}}',
  ])('met de côté des données illisibles et le signale : %s', (raw) => {
    localStorage.setItem('calculus.progress', raw)
    const repository = new LocalStorageProgressRepository(localStorage)

    expect(repository.load()).toEqual(EMPTY_PROGRESS)
    expect(repository.hasUnreadableData()).toBe(true)
    expect(localStorage.getItem('calculus.progress.unreadable')).toBe(raw)
  })

  it('garde la progression en mémoire si le stockage refuse d’écrire', () => {
    const full = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota')
      },
    }
    const repository = new LocalStorageProgressRepository(full)
    repository.save(saved)
    expect(repository.load()).toEqual(saved)
  })
})
