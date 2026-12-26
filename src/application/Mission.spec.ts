import { describe, expect, it } from 'vite-plus/test'
import { Mission, type Step } from './Mission'
import { fakeServices } from './testing/fakeServices'

function ofKind<K extends Step['kind']>(mission: Mission, kind: K) {
  const step = mission.step
  if (step.kind !== kind) throw new Error(`attendu ${kind}, obtenu ${step.kind}`)
  return step as Extract<Step, { kind: K }>
}

describe('mission', () => {
  it('commence par « voir » : combien de places vides ?', () => {
    const mission = new Mission(fakeServices())
    const step = ofKind(mission, 'see')

    mission.answer(10 - step.filled)

    expect(ofKind(mission, 'see').status).toBe('correct')
  })

  it('enchaîne voir, comprendre, s’exercer puis la fin selon le temps', () => {
    const services = fakeServices()
    const mission = new Mission(services)
    const kinds = [mission.step.kind]
    for (const minute of [1, 3, 4.5]) {
      services.clock.set(minute)
      mission.next()
      kinds.push(mission.step.kind)
    }
    expect(kinds).toEqual(['see', 'understand', 'practise', 'done'])
  })

  it('enregistre une réussite en exercice', () => {
    const services = fakeServices()
    const mission = new Mission(services)
    services.clock.set(3)
    mission.next()

    const { calculation } = ofKind(mission, 'practise')
    mission.answer(calculation.left + calculation.right)

    expect(ofKind(mission, 'practise').status).toBe('correct')
    expect(Object.values(services.repository.load().records)).toMatchObject([
      { streak: 1, touched: true },
    ])
  })

  it('après une erreur, montre l’aide puis ne compte pas le second essai', () => {
    const services = fakeServices()
    const mission = new Mission(services)
    services.clock.set(3)
    mission.next()
    const { calculation } = ofKind(mission, 'practise')

    mission.answer(0)
    mission.showHelp()
    expect(ofKind(mission, 'help').calculation).toEqual(calculation)
    mission.retry()
    mission.answer(calculation.left + calculation.right)

    expect(ofKind(mission, 'practise').status).toBe('correct')
    expect(Object.values(services.repository.load().records)).toMatchObject([
      { streak: 0, touched: false },
    ])
  })

  it('termine en listant les calculs qui chauffent', () => {
    const services = fakeServices()
    const mission = new Mission(services)
    services.clock.set(3)
    mission.next()
    const { calculation } = ofKind(mission, 'practise')
    mission.answer(calculation.left + calculation.right)
    services.clock.set(5)
    mission.next()

    const done = ofKind(mission, 'done')
    expect(done.warm).toEqual([calculation])
    expect(done.lit).toEqual([])
  })
})
