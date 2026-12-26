import { describe, expect, it } from 'vite-plus/test'
import { subtraction } from '../domain/calculation/Calculation'
import { calculationId } from '../domain/calculation/crossingTen'
import { ADDITION, type Destination } from '../domain/destination/Destination'
import { Mission, type Step } from './Mission'
import { EMPTY_PROGRESS } from './ports'
import { fakeServices } from './testing/fakeServices'

const tested = () => fakeServices({ ...EMPTY_PROGRESS, tested: true })

function ofKind<K extends Step['kind']>(mission: Mission, kind: K) {
  const step = mission.step
  if (step.kind !== kind) throw new Error(`attendu ${kind}, obtenu ${step.kind}`)
  return step as Extract<Step, { kind: K }>
}

/** Avance jusqu'à la phase « s'exercer ». */
function practising(services = tested()) {
  const mission = new Mission(services, ADDITION)
  services.clock.set(3)
  mission.next()
  return { mission, services }
}

describe('destination', () => {
  /** La destination ne fournit que l’addition : des soustractions servent ici de doublure. */
  const other: Destination = {
    calculations: Array.from({ length: 10 }, (_, i) => subtraction(18, i)),
  }

  it('pose les calculs de la destination et attend leur résultat', () => {
    const services = fakeServices()
    const mission = new Mission(services, other)
    while (mission.step.kind === 'placement') {
      const { calculation } = ofKind(mission, 'placement')
      mission.answer(calculation.left - calculation.right)
    }

    expect(Object.keys(services.repository.load().records)).toEqual(
      other.calculations.map(calculationId),
    )
  })
})

describe('test de départ', () => {
  it('pose 10 additions différentes avant la première mission, puis commence', () => {
    const services = fakeServices()
    const mission = new Mission(services, ADDITION)
    const asked = new Set<string>()
    while (mission.step.kind === 'placement') {
      const { calculation } = ofKind(mission, 'placement')
      asked.add(calculationId(calculation))
      mission.answer(calculation.left + calculation.right)
    }

    expect(asked.size).toBe(10)
    expect(mission.step.kind).toBe('tens')
    expect(services.repository.load().tested).toBe(true)
    expect(Object.keys(services.repository.load().records)).toHaveLength(10)
  })

  it('ne retient que les réponses justes et rapides', () => {
    const services = fakeServices()
    const mission = new Mission(services, ADDITION)
    const slow = ofKind(mission, 'placement').calculation
    services.clock.set(1)
    mission.answer(slow.left + slow.right)
    mission.answer(0)

    expect(services.repository.load().records).toEqual({})
  })
})

describe('mission', () => {
  it('commence par la chasse aux dizaines : la paire puis le total', () => {
    const mission = new Mission(tested(), ADDITION)
    const [a, b, c] = ofKind(mission, 'tens').numbers
    const pair: [number, number] = a + b === 10 ? [0, 1] : a + c === 10 ? [0, 2] : [1, 2]

    mission.choosePair(...pair)
    mission.answer(a + b + c)

    expect(ofKind(mission, 'tens').status).toBe('correct')
  })

  it('enchaîne voir, comprendre, s’exercer puis la fin selon le temps', () => {
    const services = tested()
    const mission = new Mission(services, ADDITION)
    const kinds = [mission.step.kind]
    for (const minute of [1, 3, 4.5]) {
      services.clock.set(minute)
      mission.next()
      kinds.push(mission.step.kind)
    }
    expect(kinds).toEqual(['tens', 'understand', 'practise', 'done'])
  })

  it('ne pose pas deux fois de suite le même calcul et alterne les formes', () => {
    const { mission } = practising()
    const first = ofKind(mission, 'practise')
    mission.next()
    const second = ofKind(mission, 'practise')

    expect(calculationId(second.calculation)).not.toBe(calculationId(first.calculation))
    expect([first.format, second.format]).toEqual(['result', 'missing'])
  })

  it('attend le nombre caché dans un calcul à trou', () => {
    const { mission } = practising()
    mission.next()
    const { calculation } = ofKind(mission, 'practise')

    mission.answer(calculation.right)

    expect(ofKind(mission, 'practise').status).toBe('correct')
  })

  it('après une erreur, montre l’aide puis ne compte pas le second essai', () => {
    const { mission, services } = practising()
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
    const { mission, services } = practising()
    const { calculation } = ofKind(mission, 'practise')
    mission.answer(calculation.left + calculation.right)
    services.clock.set(5)
    mission.next()

    const done = ofKind(mission, 'done')
    expect(done.warm).toEqual([calculation])
    expect(done.lit).toEqual([])
  })
})
