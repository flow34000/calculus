import { beforeEach, describe, expect, it } from 'vite-plus/test'
import { EMPTY_PROGRESS, type Progress } from '../application/ports'
import { LocalStorageProgressRepository } from './LocalStorageProgressRepository'

const saved: Progress = {
  duration: 10,
  tested: true,
  subtractionTested: true,
  missingPartTested: true,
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
      removeItem: () => {},
    }
    const repository = new LocalStorageProgressRepository(full)
    repository.save(saved)
    expect(repository.load()).toEqual(saved)
  })
})

describe('sauvegarde locale d’avant la soustraction', () => {
  beforeEach(() => localStorage.clear())

  it('la relit sans perte, avec le test de soustraction non passé', () => {
    const { subtractionTested: _, missingPartTested: __, ...before } = saved
    localStorage.setItem('calculus.progress', JSON.stringify({ version: 1, ...before }))
    const repository = new LocalStorageProgressRepository(localStorage)

    const flags = { subtractionTested: false, missingPartTested: false }
    expect(repository.load()).toEqual({ ...before, ...flags })
    expect(repository.hasUnreadableData()).toBe(false)
  })

  it('relit une sauvegarde d’avant « Trouver ce qui manque », avec son test non passé', () => {
    const { missingPartTested: _, ...before } = saved
    localStorage.setItem('calculus.progress', JSON.stringify({ version: 1, ...before }))
    const repository = new LocalStorageProgressRepository(localStorage)

    expect(repository.load()).toEqual({ ...before, missingPartTested: false })
  })

  it('met de côté un test de soustraction qui n’est ni passé ni non passé', () => {
    const raw = JSON.stringify({ version: 1, ...saved, subtractionTested: 'oui' })
    localStorage.setItem('calculus.progress', raw)

    expect(new LocalStorageProgressRepository(localStorage).hasUnreadableData()).toBe(true)
  })
})

describe('remplacement et réinitialisation', () => {
  beforeEach(() => localStorage.clear())

  const unreadableRepository = () => {
    localStorage.setItem('calculus.progress', 'pas du JSON')
    const repository = new LocalStorageProgressRepository(localStorage)
    repository.load()
    return repository
  }

  it('remplace la progression et ne signale plus de sauvegarde illisible', () => {
    const repository = unreadableRepository()

    repository.replace(saved)

    expect(repository.hasUnreadableData()).toBe(false)
    expect(new LocalStorageProgressRepository(localStorage).load()).toEqual(saved)
  })

  it('efface tout, y compris la sauvegarde mise de côté', () => {
    const repository = unreadableRepository()
    repository.save(saved)

    repository.reset()

    expect(repository.load()).toEqual(EMPTY_PROGRESS)
    expect(repository.hasUnreadableData()).toBe(false)
    expect(localStorage.length).toBe(0)
  })
})
