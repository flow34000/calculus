import { describe, expect, it } from 'vite-plus/test'
import {
  addition,
  calculationId,
  multiplication,
  resultOf,
  subtraction,
  written,
} from '../domain/calculation/Calculation'
import {
  ADD_NEAR_TENS,
  ADDITION,
  MISSING_PART,
  SUBTRACT_NEAR_TENS,
  SUBTRACTION,
  TIMES_FIVE,
  TIMES_SIX_TO_NINE,
  TIMES_TEN_HUNDRED,
  TIMES_THREE_FOUR,
  type Course,
} from '../domain/course/catalogue'
import { starId, starName } from '../domain/course/Star'
import { expectedAnswer, Mission, type Step } from './Mission'
import { EMPTY_PROGRESS, type Progress } from './ports'
import { fakeServices } from './testing/fakeServices'
import { TWO_DIGITS_TIMES_TEN } from '../domain/course/timesTenHundredTiers'

const tested = () =>
  fakeServices({
    ...EMPTY_PROGRESS,
    testedCourses: ['addition', 'subtraction', 'missingPart'],
  })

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

describe('parcours', () => {
  /** Les calculs viennent du parcours : des soustractions servent ici de doublure. */
  const other: Course = {
    ...ADDITION,
    stars: Array.from({ length: 10 }, (_, i) => subtraction(18, i)),
  }

  it('pose les calculs du parcours et attend leur résultat', () => {
    const services = fakeServices()
    const mission = new Mission(services, other)
    while (mission.step.kind === 'placement') {
      const { calculation } = ofKind(mission, 'placement')
      mission.answer(calculation.left - calculation.right)
    }

    expect(Object.keys(services.repository.load().records)).toEqual(other.stars.map(starId))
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
    expect(services.repository.load().testedCourses).toContain('addition')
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

describe('petit parcours', () => {
  const small = (count: number): Course => ({
    ...ADDITION,
    stars: ADDITION.stars.slice(0, count),
  })

  it.each([1, 3])('pose une fois chacun de ses %i calculs au test de départ', (count) => {
    const mission = new Mission(fakeServices(), small(count))
    const asked: string[] = []
    while (mission.step.kind === 'placement') {
      const { calculation, total } = ofKind(mission, 'placement')
      expect(total).toBe(count)
      asked.push(calculationId(calculation))
      mission.answer(0)
    }

    expect(asked).toEqual(['9+2', '8+4', '7+6'].slice(0, count))
    expect(mission.step.kind).toBe('tens')
  })

  it('se joue jusqu’au bilan avec un seul calcul', () => {
    const services = tested()
    const mission = new Mission(services, small(1))
    for (const minutes of [1, 1.5, 2, 3, 4]) {
      services.clock.set(minutes)
      mission.next()
    }
    services.clock.set(5)
    mission.next()

    expect(mission.step.kind).toBe('done')
  })
})

describe('test de départ de la soustraction', () => {
  /** Répond à la question posée après `seconds` secondes. */
  function answerAfter(mission: Mission, services: ReturnType<typeof fakeServices>) {
    let elapsed = 0
    return (seconds: number, value?: number) => {
      const { calculation } = ofKind(mission, 'placement')
      elapsed += seconds
      services.clock.set(elapsed / 60)
      mission.answer(value ?? resultOf(calculation))
      return calculationId(calculation)
    }
  }

  const retained = (services: ReturnType<typeof fakeServices>) =>
    Object.keys(services.repository.load().records)

  function skipPlacement(mission: Mission) {
    while (mission.step.kind === 'placement') mission.answer(-1)
  }

  it('pose les 10 premières soustractions de la liste, puis commence', () => {
    const services = fakeServices()
    const mission = new Mission(services, SUBTRACTION)
    const asked: string[] = []
    while (mission.step.kind === 'placement') {
      const { calculation } = ofKind(mission, 'placement')
      asked.push(calculationId(calculation))
      mission.answer(-1)
    }

    expect(asked).toEqual(SUBTRACTION.stars.slice(0, 10).map(calculationId))
    expect(mission.step.kind).toBe('tens')
    expect(retained(services)).toEqual([])
  })

  it('retient les réponses justes en 12 secondes au plus', () => {
    const services = fakeServices()
    const mission = new Mission(services, SUBTRACTION)
    const reply = answerAfter(mission, services)

    const fluent = reply(12)
    reply(12.1)
    reply(1, 0)

    expect(retained(services)).toEqual([fluent])
  })

  it('garde 8 secondes pour l’addition', () => {
    const services = fakeServices()
    const mission = new Mission(services, ADDITION)
    const reply = answerAfter(mission, services)

    const fluent = reply(8)
    reply(8.1)

    expect(retained(services)).toEqual([fluent])
  })

  it('ne le pose qu’une fois', () => {
    const services = fakeServices()
    skipPlacement(new Mission(services, SUBTRACTION))

    expect(new Mission(services, SUBTRACTION).step.kind).toBe('tens')
  })

  it('est indépendant du test de l’addition, dans les deux sens', () => {
    const additionFirst = fakeServices()
    skipPlacement(new Mission(additionFirst, ADDITION))
    expect(new Mission(additionFirst, SUBTRACTION).step.kind).toBe('placement')

    const subtractionFirst = fakeServices()
    skipPlacement(new Mission(subtractionFirst, SUBTRACTION))
    expect(new Mission(subtractionFirst, ADDITION).step.kind).toBe('placement')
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

  it('sans « voir », commence par comprendre et s’exerce jusqu’à faire le point', () => {
    const services = tested()
    const mission = new Mission(services, { ...ADDITION, hasSee: false })
    const kinds = [mission.step.kind]
    for (const minute of [2, 4.4, 4.5]) {
      services.clock.set(minute)
      mission.next()
      kinds.push(mission.step.kind)
    }
    expect(kinds).toEqual(['understand', 'practise', 'practise', 'done'])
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

/** Hasard reproductible. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

describe('mission « Retour sur Terre »', () => {
  function practisingSubtraction(services = tested()) {
    const mission = new Mission(services, SUBTRACTION)
    services.clock.set(3)
    mission.next()
    return { mission, services }
  }

  it('commence par la chasse aux dizaines, sans le test de départ de l’addition', () => {
    const services = fakeServices({ ...EMPTY_PROGRESS, testedCourses: ['subtraction'] })
    const mission = new Mission(services, SUBTRACTION)

    expect(mission.step.kind).toBe('tens')
    expect(services.repository.load().testedCourses).not.toContain('addition')
  })

  it('ne pose que « 13 − 5 = ? » et attend la différence', () => {
    const { mission, services } = practisingSubtraction()

    for (let question = 0; question < 4; question++) {
      const { calculation, format } = ofKind(mission, 'practise')
      expect(format).toBe('result')
      mission.answer(calculation.left - calculation.right)
      expect(ofKind(mission, 'practise').status).toBe('correct')
      mission.next()
    }

    const ids = Object.keys(services.repository.load().records)
    expect(ids).toHaveLength(4)
    expect(ids.every((id) => id.includes('−'))).toBe(true)
  })
})

describe('découpe maligne de soustraction', () => {
  const lit = { streak: 3, successDays: ['a', 'b'], touched: true, lit: true }
  const allLit = () => Object.fromEntries(SUBTRACTION.stars.map((c) => [calculationId(c), lit]))

  function understanding(services = tested()) {
    const mission = new Mission(services, SUBTRACTION)
    services.clock.set(1)
    mission.next()
    return mission
  }

  it('découvre un calcul nouveau avec la fusée, puis alterne avec la découpe', () => {
    const mission = understanding()
    const kinds = [mission.step.kind]
    for (let draw = 0; draw < 2; draw++) {
      mission.next()
      kinds.push(mission.step.kind)
    }

    expect(kinds).toEqual(['understand', 'split', 'understand'])
  })

  it('propose trois coupes dont une mène à 10, et la fusée sous 4 à retirer', () => {
    const services = {
      ...fakeServices({ ...EMPTY_PROGRESS, testedCourses: ['subtraction'], records: allLit() }),
      random: seeded(7),
    }
    const mission = understanding(services)

    const seen = new Set<string>()
    for (let draw = 0; draw < 100; draw++) {
      const step = mission.step
      if (step.kind !== 'understand' && step.kind !== 'split') throw new Error(step.kind)
      const { left, right } = step.calculation
      seen.add(step.kind)
      expect(step.kind).toBe(right >= 4 ? 'split' : 'understand')
      if (step.kind === 'split') {
        expect(new Set(step.choices).size).toBe(3)
        expect(step.choices).toContain(left - 10)
        expect(step.choices.every((first) => first >= 1 && first < right)).toBe(true)
      }
      mission.next()
    }
    expect([...seen].toSorted()).toEqual(['split', 'understand'])
  })

  it('n’accepte que la première part qui mène à 10', () => {
    const mission = understanding(
      fakeServices({ ...EMPTY_PROGRESS, testedCourses: ['subtraction'], records: allLit() }),
    )
    const { calculation, choices } = ofKind(mission, 'split')
    const toTen = calculation.left - 10

    mission.chooseSplit(choices.find((first) => first !== toTen)!)
    expect(ofKind(mission, 'split').status).toBe('incorrect')
    mission.chooseSplit(toTen)
    expect(ofKind(mission, 'split').status).toBe('correct')
  })
})

describe('additions mêlées à « Retour sur Terre »', () => {
  const touched = { streak: 1, successDays: ['a'], touched: true, lit: false }
  const failed = { streak: 0, successDays: [], touched: false, lit: false }
  const lit = { streak: 3, successDays: ['a', 'b'], touched: true, lit: true }

  const recordsFor = (calculations: typeof ADDITION.stars, record: typeof lit) =>
    Object.fromEntries(calculations.map((c) => [calculationId(c), record]))

  /** Avance jusqu'à la phase « s'exercer », avec un hasard qui tire une addition par défaut. */
  function practisingWith(records: Record<string, typeof lit>, random = () => 0) {
    const services = { ...tested(), random }
    services.repository.save({ ...services.repository.load(), records })
    const mission = new Mission(services, SUBTRACTION)
    services.clock.set(3)
    mission.next()
    return { mission, services }
  }

  function asked(mission: Mission, count: number) {
    return Array.from({ length: count }, () => {
      const { calculation } = ofKind(mission, 'practise')
      mission.next()
      return calculation
    })
  }

  it('pose environ un calcul sur quatre parmi les additions réussies au moins une fois', () => {
    const succeeded = ADDITION.stars.slice(0, 12)
    const records = {
      ...recordsFor(ADDITION.stars.slice(12), failed),
      ...recordsFor(succeeded, touched),
    }
    const { mission } = practisingWith(records, seeded(7))

    const additions = asked(mission, 1000).filter((c) => c.operator === 'add')

    expect(additions.length).toBeGreaterThan(200)
    expect(additions.length).toBeLessThan(300)
    const allowed = new Set(succeeded.map(calculationId))
    expect(additions.filter((c) => !allowed.has(calculationId(c)))).toEqual([])
  })

  it('ne pose que des soustractions sans aucune addition réussie', () => {
    const { mission } = practisingWith(recordsFor(ADDITION.stars, failed))

    expect(asked(mission, 20).filter((c) => c.operator === 'add')).toEqual([])
  })

  it('ne repose pas la seule addition réussie coup sur coup', () => {
    const { mission } = practisingWith({ '9+2': touched })

    const operators = asked(mission, 6).map((c) => c.operator)

    expect(operators).toEqual(['add', 'subtract', 'subtract', 'subtract', 'subtract', 'add'])
  })

  it('ne pose les additions mêlées qu’avec leur résultat à trouver', () => {
    const { mission } = practisingWith(recordsFor(ADDITION.stars, touched))
    const first = ofKind(mission, 'practise')
    mission.next()
    const second = ofKind(mission, 'practise')

    expect([first.calculation.operator, second.calculation.operator]).toEqual(['add', 'add'])
    expect([first.format, second.format]).toEqual(['result', 'result'])
  })

  it('met à jour le suivi de l’addition', () => {
    const { mission, services } = practisingWith({ '9+2': touched })

    mission.answer(11)

    expect(services.repository.load().records['9+2']).toMatchObject({ streak: 2 })
  })

  it('annonce l’étoile d’une addition allumée pendant la mission', () => {
    const almost = { streak: 2, successDays: ['a'], touched: true, lit: false }
    const { mission, services } = practisingWith({ '9+2': almost })
    const { calculation } = ofKind(mission, 'practise')
    mission.answer(11)
    services.clock.set(5)
    mission.next()

    expect(ofKind(mission, 'done').lit).toEqual([calculation])
  })

  it('n’annonce pas comme nouvelle une addition allumée avant la mission', () => {
    const { mission, services } = practisingWith({ '9+2': lit })
    expect(ofKind(mission, 'practise').calculation.operator).toBe('add')
    mission.answer(11)
    services.clock.set(5)
    mission.next()

    expect(ofKind(mission, 'done')).toMatchObject({ lit: [], warm: [] })
  })
})

describe('« Trouver ce qui manque »', () => {
  function started(services = tested(), minutes = 3) {
    const mission = new Mission(services, MISSING_PART)
    services.clock.set(minutes)
    mission.next()
    return { mission, services }
  }

  it('a son test de départ, sur ses 10 premières soustractions', () => {
    const services = fakeServices({ ...EMPTY_PROGRESS, testedCourses: ['addition', 'subtraction'] })
    const mission = new Mission(services, MISSING_PART)
    const asked: string[] = []
    while (mission.step.kind === 'placement') {
      asked.push(calculationId(ofKind(mission, 'placement').calculation))
      mission.answer(-1)
    }

    expect(asked).toEqual(MISSING_PART.stars.slice(0, 10).map(calculationId))
    expect(services.repository.load().testedCourses).toContain('missingPart')
  })

  it('ne coupe aucun nombre : la fusée à chaque fois', () => {
    const { mission } = started(tested(), 1)

    const kinds = Array.from({ length: 6 }, () => {
      const { kind } = mission.step
      mission.next()
      return kind
    })

    expect(new Set(kinds)).toEqual(new Set(['understand']))
  })

  it('alterne « 12 − 9 = ? » et « 9 + ? = 12 », et attend la différence', () => {
    const { mission, services } = started()

    const formats = Array.from({ length: 4 }, () => {
      const { calculation, format } = ofKind(mission, 'practise')
      mission.answer(calculation.left - calculation.right)
      expect(ofKind(mission, 'practise').status).toBe('correct')
      mission.next()
      return format
    })

    expect(formats).toEqual(['result', 'missing', 'result', 'missing'])
    const ids = Object.keys(services.repository.load().records)
    expect(ids).toHaveLength(4)
    expect(ids.every((id) => id.includes('−'))).toBe(true)
  })

  it('garde le format à trou dans l’aide', () => {
    const { mission } = started()
    mission.next()

    mission.showHelp()

    expect(ofKind(mission, 'help').format).toBe('missing')
  })
})

describe('stratégie portée par l’étape', () => {
  const touched = { streak: 1, successDays: ['a'], touched: true, lit: false }

  /** Avance jusqu'à la phase « s'exercer ». */
  function practisingOn(course: Course, records: Progress['records'] = {}) {
    const services = { ...tested(), random: () => 0 }
    services.repository.save({ ...services.repository.load(), records })
    const mission = new Mission(services, course)
    services.clock.set(3)
    mission.next()
    return mission
  }

  it('est celle que le parcours déclare, sans la déduire des nombres', () => {
    // 12 − 9 relève de « Trouver ce qui manque » : ici, le parcours en décide autrement.
    const mission = practisingOn({ ...SUBTRACTION, stars: [subtraction(12, 9)] })

    expect(ofKind(mission, 'practise')).toMatchObject({ strategy: 'downToTen', format: 'result' })
    mission.showHelp()
    expect(ofKind(mission, 'help').strategy).toBe('downToTen')
  })

  it('reste celle de son parcours d’origine pour une addition mêlée', () => {
    const mission = practisingOn(SUBTRACTION, { '9+2': touched })

    expect(ofKind(mission, 'practise')).toMatchObject({
      calculation: addition(9, 2),
      strategy: 'makeTen',
    })
  })
})

describe('parcours joués', () => {
  it('note le dernier parcours dès le décollage', () => {
    const services = fakeServices()
    expect(services.repository.load().lastCourse).toBeUndefined()

    new Mission(services, SUBTRACTION)
    expect(services.repository.load().lastCourse).toBe('subtraction')
    new Mission(services, ADDITION)
    expect(services.repository.load().lastCourse).toBe('addition')
  })

  it('n’ajoute un parcours aux testés qu’une fois son test de départ terminé', () => {
    const services = fakeServices()
    const mission = new Mission(services, ADDITION)
    mission.answer(0)
    expect(services.repository.load().testedCourses).toEqual([])

    while (mission.step.kind === 'placement') mission.answer(0)
    expect(services.repository.load().testedCourses).toEqual(['addition'])
  })
})

describe('« Le 5 »', () => {
  const STARS = ['3×5', '4×5', '5×5', '5×6', '5×7', '5×8', '5×9']
  const ready = () => fakeServices({ ...EMPTY_PROGRESS, testedCourses: ['timesFive'] })

  /** Passe le test de départ et retient les calculs tels qu'ils ont été posés. */
  function placed(services: ReturnType<typeof fakeServices>) {
    const mission = new Mission(services, TIMES_FIVE)
    const asked: string[] = []
    while (mission.step.kind === 'placement') {
      const { calculation, total } = ofKind(mission, 'placement')
      expect(total).toBe(7)
      asked.push(written(calculation))
      mission.answer(resultOf(calculation))
    }
    return { mission, asked }
  }

  it('pose les 7 calculs au test de départ, puis passe à « comprendre »', () => {
    const services = fakeServices()
    const { mission, asked } = placed(services)

    expect(asked).toEqual(['5 × 3', '5 × 4', '5 × 5', '5 × 6', '5 × 7', '5 × 8', '5 × 9'])
    expect(mission.step.kind).toBe('understand')
    expect(Object.keys(services.repository.load().records)).toEqual(STARS)
  })

  it('tire au sort le sens posé, sous la même étoile', () => {
    const services = { ...fakeServices(), random: () => 0.2 }
    const { asked } = placed(services)

    expect(asked).toEqual(['3 × 5', '4 × 5', '5 × 5', '6 × 5', '7 × 5', '8 × 5', '9 × 5'])
    expect(Object.keys(services.repository.load().records)).toEqual(STARS)
  })

  it('retient au test de départ les réponses justes en 8 secondes au plus', () => {
    const services = fakeServices()
    const mission = new Mission(services, TIMES_FIVE)
    services.clock.set(8 / 60)
    mission.answer(15)
    services.clock.set(16.1 / 60)
    mission.answer(20)

    expect(Object.keys(services.repository.load().records)).toEqual(['3×5'])
  })

  it('allume l’étoile sans exiger les deux sens', () => {
    const almost = { streak: 2, successDays: ['a'], touched: true, lit: false }
    const services = {
      ...fakeServices({
        ...EMPTY_PROGRESS,
        testedCourses: ['timesFive'],
        records: { '5×8': almost },
      }),
      random: () => 0.2,
    }
    const mission = new Mission(services, { ...TIMES_FIVE, stars: [multiplication(5, 8)] })
    services.clock.set(2)
    mission.next()
    const { calculation } = ofKind(mission, 'practise')
    expect(written(calculation)).toBe('8 × 5')

    mission.answer(40)
    services.clock.set(5)
    mission.next()

    expect(ofKind(mission, 'done').lit).toEqual([calculation])
    expect(Object.keys(services.repository.load().records)).toEqual(['5×8'])
  })

  it('fait comprendre avec le rectangle à chaque fois, sans découpe à choisir', () => {
    const services = { ...ready(), random: seeded(7) }
    const mission = new Mission(services, TIMES_FIVE)

    const steps = Array.from({ length: 20 }, () => {
      const step = ofKind(mission, 'understand')
      mission.next()
      return step
    })

    expect(new Set(steps.map((step) => step.strategy))).toEqual(new Set(['halfOfTen']))
    const rows = new Set(steps.map((step) => step.calculation.left === 5))
    expect(rows).toEqual(new Set([true, false]))
  })

  it('pose une fois sur deux le calcul à trou, qui compte pour la même étoile', () => {
    const services = { ...ready(), random: () => 0.2 }
    const mission = new Mission(services, TIMES_FIVE)
    services.clock.set(2)
    mission.next()

    const first = ofKind(mission, 'practise')
    mission.answer(resultOf(first.calculation))
    mission.next()
    const second = ofKind(mission, 'practise')
    // Posé « 8 × ? = 40 » : le nombre caché est le 5.
    expect(second.calculation.right).toBe(5)
    mission.answer(5)

    expect([first.format, second.format]).toEqual(['result', 'missing'])
    expect(ofKind(mission, 'practise').status).toBe('correct')
    const ids = Object.keys(services.repository.load().records)
    expect(ids).toHaveLength(2)
    expect(ids.every((id) => STARS.includes(id))).toBe(true)
  })

  it('garde le sens posé dans l’aide et au second essai', () => {
    const services = { ...ready(), random: () => 0.2 }
    const mission = new Mission(services, TIMES_FIVE)
    services.clock.set(2)
    mission.next()
    const { calculation } = ofKind(mission, 'practise')

    mission.showHelp()
    expect(ofKind(mission, 'help').calculation).toEqual(calculation)
    mission.retry()

    expect(ofKind(mission, 'practise').calculation).toEqual(calculation)
  })
})

describe('« 3 et 4 »', () => {
  it('pose 10 de ses 11 calculs au test de départ, puis passe à « comprendre »', () => {
    const mission = new Mission(fakeServices(), TIMES_THREE_FOUR)
    const asked = new Set<string>()
    while (mission.step.kind === 'placement') {
      const { calculation, total } = ofKind(mission, 'placement')
      expect(total).toBe(10)
      asked.add(calculationId(calculation))
      mission.answer(resultOf(calculation))
    }

    expect(asked.size).toBe(10)
    expect(mission.step.kind).toBe('understand')
  })
})

describe('« 6 à 9 »', () => {
  const touched = { streak: 1, successDays: ['a'], touched: true, lit: false }
  const failed = { streak: 0, successDays: [], touched: false, lit: false }

  /** Les questions de « s'exercer », avec ces calculs déjà tentés dans les autres parcours. */
  function asked(records: Progress['records'], count: number) {
    const services = {
      ...fakeServices({ ...EMPTY_PROGRESS, testedCourses: ['timesSixToNine'], records }),
      random: seeded(7),
    }
    const mission = new Mission(services, TIMES_SIX_TO_NINE)
    services.clock.set(2)
    mission.next()
    return Array.from({ length: count }, () => {
      const step = ofKind(mission, 'practise')
      mission.next()
      return step
    })
  }

  const own = new Set(TIMES_SIX_TO_NINE.stars.map(calculationId))
  const revisited = (steps: ReturnType<typeof asked>) =>
    steps.filter((step) => !own.has(calculationId(step.calculation)))

  it('reprend les calculs réussis de « Le 5 » et de « 3 et 4 », avec leur résultat à trouver', () => {
    const steps = asked({ '5×7': touched, '3×8': touched, '4×4': failed }, 200)

    const others = revisited(steps)
    expect(
      new Set(others.map((s) => `${calculationId(s.calculation)} ${s.strategy} ${s.format}`)),
    ).toEqual(new Set(['5×7 halfOfTen result', '3×8 cutRows result']))
    // Ses propres calculs se posent aussi à trou.
    expect(steps.some((step) => step.format === 'missing')).toBe(true)
  })

  it('ne pose que ses calculs tant qu’aucun autre n’est réussi', () => {
    expect(revisited(asked({ '5×7': failed }, 50))).toEqual([])
  })
})

describe('parcours à paliers', () => {
  it('pose au test de départ une question par palier, enregistrée sous le palier', () => {
    const services = fakeServices()
    const mission = new Mission(services, TIMES_TEN_HUNDRED)
    const asked: string[] = []
    while (mission.step.kind === 'placement') {
      const { calculation, total } = ofKind(mission, 'placement')
      expect(total).toBe(4)
      asked.push(written(calculation))
      mission.answer(resultOf(calculation))
    }

    expect(asked).toEqual(['55 × 10', '550 × 10', '6 × 100', '55 × 100'])
    expect(Object.keys(services.repository.load().records)).toEqual([
      'palier:deux-chiffres-x10',
      'palier:trois-chiffres-x10',
      'palier:un-chiffre-x100',
      'palier:deux-chiffres-x100',
    ])
  })

  /** Une mission déjà passée par le test de départ, à « s’exercer », sur un seul palier. */
  function practisingTier(records: Progress['records'] = {}, day = '2026-12-26') {
    const services = {
      ...fakeServices({ ...EMPTY_PROGRESS, testedCourses: ['timesTenHundred'], records }),
      random: seeded(7),
    }
    services.clock.today = () => day
    const mission = new Mission(services, { ...TIMES_TEN_HUNDRED, stars: [TWO_DIGITS_TIMES_TEN] })
    services.clock.set(1)
    mission.next()
    return { mission, services }
  }

  it('allume le palier après 3 réussites sur 2 jours, avec des nombres différents', () => {
    const asked: number[] = []
    const reply = (mission: Mission) => {
      const { calculation, format } = ofKind(mission, 'practise')
      asked.push(resultOf(calculation))
      mission.answer(expectedAnswer(calculation, format))
    }

    const first = practisingTier()
    reply(first.mission)
    first.mission.next()
    reply(first.mission)
    const { records } = first.services.repository.load()
    expect(records['palier:deux-chiffres-x10']).toMatchObject({ streak: 2, lit: false })

    const second = practisingTier(records, '2026-12-27')
    reply(second.mission)

    expect(new Set(asked).size).toBeGreaterThan(1)
    expect(second.services.repository.load().records).toEqual({
      'palier:deux-chiffres-x10': expect.objectContaining({ streak: 3, lit: true }),
    })
    second.services.clock.set(5)
    second.mission.next()
    expect(ofKind(second.mission, 'done')).toMatchObject({ lit: [TWO_DIGITS_TIMES_TEN], warm: [] })
  })

  it('annonce en fin de mission le palier qui chauffe, et non le calcul posé', () => {
    const { mission, services } = practisingTier()
    const { calculation, format } = ofKind(mission, 'practise')
    mission.answer(expectedAnswer(calculation, format))
    services.clock.set(5)
    mission.next()

    expect(ofKind(mission, 'done')).toMatchObject({ lit: [], warm: [TWO_DIGITS_TIMES_TEN] })
  })
})

describe('durée de « comprendre »', () => {
  it('est celle que le parcours fixe, le reste allant à « s’exercer »', () => {
    const services = fakeServices({ ...EMPTY_PROGRESS, testedCourses: ['timesFive'] })
    const mission = new Mission(services, { ...TIMES_FIVE, understandMinutes: 2 })
    // Sur 5 minutes : « comprendre » s’arrête à 1 minute, « s’exercer » à 4 minutes 30.
    const kinds = [0.9, 1, 4.4, 4.5].map((minute) => {
      services.clock.set(minute)
      mission.next()
      return mission.step.kind
    })

    expect(kinds).toEqual(['understand', 'practise', 'practise', 'done'])
  })
})

describe('« × 10 et × 100 »', () => {
  const ready = () => fakeServices({ ...EMPTY_PROGRESS, testedCourses: ['timesTenHundred'] })

  type Factors = { left: number; right: number }
  const isSlide = (factor: number) => factor === 10 || factor === 100
  /** Le nombre qui glisse : le facteur qui n’est ni 10 ni 100. */
  const slid = ({ left, right }: Factors) => (isSlide(left) ? right : left)
  /** Le palier d’un calcul : son multiplicateur et le nombre de chiffres de l’autre facteur. */
  const tierOf = (calculation: Factors) => {
    const by = isSlide(calculation.left) ? calculation.left : calculation.right
    const digits = String(slid(calculation)).length
    return `${digits} ${digits > 1 ? 'chiffres' : 'chiffre'} × ${by}`
  }
  const TIERS = ['2 chiffres × 10', '3 chiffres × 10', '1 chiffre × 100', '2 chiffres × 100']

  /** Les questions de « s’exercer », avec le palier que chacune fait travailler. */
  function asked(random: () => number, count: number) {
    const services = { ...ready(), random }
    const mission = new Mission(services, TIMES_TEN_HUNDRED)
    services.clock.set(1)
    mission.next()
    return Array.from({ length: count }, () => {
      const step = ofKind(mission, 'practise')
      mission.next()
      return { ...step, tier: tierOf(step.calculation) }
    })
  }

  it('retient au test de départ les réponses justes en 10 secondes au plus', () => {
    const services = fakeServices()
    const mission = new Mission(services, TIMES_TEN_HUNDRED)
    const first = ofKind(mission, 'placement')
    expect(first.total).toBe(4)
    services.clock.set(10 / 60)
    mission.answer(resultOf(first.calculation))
    const second = ofKind(mission, 'placement')
    services.clock.set(20.1 / 60)
    mission.answer(resultOf(second.calculation))
    mission.answer(0)
    mission.answer(0)

    const { records } = services.repository.load()
    expect(Object.keys(records)).toEqual(['palier:deux-chiffres-x10'])
    expect(records['palier:deux-chiffres-x10']).toMatchObject({ touched: true, lit: false })
    expect(mission.step.kind).toBe('understand')
  })

  it('tire au sort le sens d’un calcul dont on cherche le résultat', () => {
    const [kept] = asked(() => 0.9, 1)
    const [swapped] = asked(() => 0.2, 1)

    expect(isSlide(kept!.calculation.right)).toBe(true)
    expect(isSlide(swapped!.calculation.left)).toBe(true)
  })

  it('cherche toujours 10 ou 100 dans un calcul à trou, quel que soit le hasard', () => {
    const gaps = asked(() => 0.2, 16).filter((step) => step.format === 'missing')

    expect(new Set(gaps.map((step) => step.calculation.right))).toEqual(new Set([10, 100]))
  })

  it('pose à chaque palier une fois sur deux le calcul à trou', () => {
    const questions = asked(seeded(7), 16)

    for (const tier of TIERS) {
      const formats = questions.filter((q) => q.tier === tier).map((q) => q.format)
      expect(formats).toEqual(['result', 'missing', 'result', 'missing'])
    }
  })

  it('ne repose pas deux fois de suite le même nombre, du test de départ à « s’exercer »', () => {
    const services = fakeServices()
    const mission = new Mission(services, TIMES_TEN_HUNDRED)
    const numbers: number[] = []
    while (mission.step.kind === 'placement') {
      numbers.push(slid(ofKind(mission, 'placement').calculation))
      mission.answer(0)
    }
    for (const minute of [0, 0.5, 1, 2, 3, 4]) {
      services.clock.set(minute)
      const step = mission.step
      if (step.kind !== 'understand' && step.kind !== 'practise') throw new Error(step.kind)
      numbers.push(slid(step.calculation))
      mission.next()
    }

    expect(numbers.filter((number, i) => number === numbers[i - 1])).toEqual([])
  })

  it('ne redonne pas à un palier son dernier nombre, même après les autres paliers', () => {
    // Un hasard fixe tirerait sinon toujours le même nombre.
    const services = fakeServices()
    const mission = new Mission(services, TIMES_TEN_HUNDRED)
    const calculations: Factors[] = []
    while (mission.step.kind === 'placement') {
      calculations.push(ofKind(mission, 'placement').calculation)
      mission.answer(0)
    }
    calculations.push(ofKind(mission, 'understand').calculation)
    services.clock.set(1)
    mission.next()
    for (let question = 0; question < 12; question++) {
      calculations.push(ofKind(mission, 'practise').calculation)
      mission.next()
    }

    for (const tier of TIERS) {
      const numbers = calculations.filter((c) => tierOf(c) === tier).map(slid)
      expect(numbers.length).toBeGreaterThanOrEqual(4)
      expect(numbers.filter((number, i) => number === numbers[i - 1])).toEqual([])
    }
  })
})

describe('« Ajouter 9, 19, 29… »', () => {
  const placed = () => fakeServices({ ...EMPTY_PROGRESS, testedCourses: ['addNearTens'] })

  /** Avance jusqu'à la phase « s'exercer » d'une mission de 5 minutes. */
  function practising(services = placed()) {
    const mission = new Mission(services, ADD_NEAR_TENS)
    services.clock.set(2)
    mission.next()
    return { mission, services }
  }

  it('pose une question par palier au test de départ, juste en 12 secondes au plus', () => {
    const services = fakeServices()
    const mission = new Mission(services, ADD_NEAR_TENS)
    let elapsed = 0
    const asked: [boolean, boolean][] = []
    for (const seconds of [12, 12.1, 1, 1]) {
      const { calculation, total, strategy } = ofKind(mission, 'placement')
      expect([total, strategy]).toEqual([4, 'overshoot'])
      const { left, right } = calculation
      asked.push([right >= 18, left + Math.ceil(right / 10) * 10 >= 100])
      elapsed += seconds
      services.clock.set(elapsed / 60)
      mission.answer(resultOf(calculation))
    }

    // Petit ou grand nombre ajouté, puis le passage de 100.
    expect(asked).toEqual([
      [false, false],
      [true, false],
      [false, true],
      [true, true],
    ])
    expect(Object.keys(services.repository.load().records)).toEqual([
      'palier:ajout-8-9',
      'palier:ajout-8-9-passe-100',
      'palier:ajout-18-39-passe-100',
    ])
    expect(services.repository.load().testedCourses).toEqual(['addNearTens'])
  })

  it('n’a pas de « voir », et « comprendre » dure 4 minutes sur 10', () => {
    const services = placed()
    services.repository.save({ ...services.repository.load(), duration: 10 })
    const mission = new Mission(services, ADD_NEAR_TENS)

    const kinds = [0, 3.9, 4, 8.9, 9].map((minutes) => {
      services.clock.set(minutes)
      mission.next()
      return mission.step.kind
    })

    expect(kinds).toEqual(['understand', 'understand', 'practise', 'practise', 'done'])
  })

  it('ne pose que « 47 + 38 = ? », sans reposer aussitôt le même départ', () => {
    const { mission } = practising({ ...placed(), random: seeded(7) })

    let previous: number | undefined
    for (let question = 0; question < 200; question++) {
      const { calculation, format } = ofKind(mission, 'practise')
      expect([calculation.operator, format]).toEqual(['add', 'result'])
      expect([8, 9]).toContain(calculation.right % 10)
      expect(calculation.left).not.toBe(previous)
      previous = calculation.left
      mission.next()
    }
  })

  it('ne reprend aucun calcul d’un autre parcours', () => {
    const touched = { streak: 1, successDays: ['a'], touched: true, lit: false }
    const services = { ...placed(), random: () => 0 }
    const records = Object.fromEntries(ADDITION.stars.map((c) => [calculationId(c), touched]))
    services.repository.save({ ...services.repository.load(), records })
    const { mission } = practising(services)

    for (let question = 0; question < 8; question++) {
      expect(ofKind(mission, 'practise').calculation.right % 10).toBeGreaterThanOrEqual(8)
      mission.next()
    }
  })

  it('termine en nommant les paliers', () => {
    const { mission, services } = practising()
    for (let question = 0; question < 4; question++) {
      mission.answer(resultOf(ofKind(mission, 'practise').calculation))
      if (question === 3) services.clock.set(5)
      mission.next()
    }

    expect(ofKind(mission, 'done').warm.map(starName).toSorted()).toEqual([
      '+ 18 à 39',
      '+ 18 à 39, en passant 100',
      '+ 8 ou 9',
      '+ 8 ou 9, en passant 100',
    ])
  })
})

describe('« Retirer 9, 19, 29… »', () => {
  const placed = () => fakeServices({ ...EMPTY_PROGRESS, testedCourses: ['subtractNearTens'] })

  /** Avance jusqu'à la phase « s'exercer » d'une mission de 5 minutes. */
  function practising(services = placed()) {
    const mission = new Mission(services, SUBTRACT_NEAR_TENS)
    services.clock.set(2)
    mission.next()
    return { mission, services }
  }

  it('pose une question par palier au test de départ, juste en 12 secondes au plus', () => {
    const services = fakeServices()
    const mission = new Mission(services, SUBTRACT_NEAR_TENS)
    let elapsed = 0
    const asked: [boolean, boolean][] = []
    for (const seconds of [12, 12.1, 1, 1]) {
      const { calculation, total, strategy } = ofKind(mission, 'placement')
      expect([total, strategy]).toEqual([4, 'overshoot'])
      const { left, right } = calculation
      asked.push([right >= 18, left >= 100])
      elapsed += seconds
      services.clock.set(elapsed / 60)
      mission.answer(resultOf(calculation))
    }

    // Petit ou grand nombre retiré, puis le passage de 100.
    expect(asked).toEqual([
      [false, false],
      [true, false],
      [false, true],
      [true, true],
    ])
    expect(Object.keys(services.repository.load().records)).toEqual([
      'palier:retrait-8-9',
      'palier:retrait-8-9-passe-100',
      'palier:retrait-18-39-passe-100',
    ])
    expect(services.repository.load().testedCourses).toEqual(['subtractNearTens'])
  })

  it('n’a pas de « voir »', () => {
    const mission = new Mission(placed(), SUBTRACT_NEAR_TENS)

    expect(mission.step.kind).toBe('understand')
  })

  it('ne pose que « 63 − 29 = ? », sans reposer aussitôt le même départ', () => {
    const { mission } = practising({ ...placed(), random: seeded(7) })

    let previous: number | undefined
    for (let question = 0; question < 200; question++) {
      const { calculation, format } = ofKind(mission, 'practise')
      expect([calculation.operator, format]).toEqual(['subtract', 'result'])
      expect([8, 9]).toContain(calculation.right % 10)
      expect(calculation.left).not.toBe(previous)
      previous = calculation.left
      mission.next()
    }
  })

  it('ne reprend aucun calcul d’un autre parcours, pas même une addition réussie', () => {
    const touched = { streak: 1, successDays: ['a'], touched: true, lit: false }
    // Sous un quart : les autres parcours du retour reprendraient une addition.
    const services = { ...placed(), random: () => 0 }
    const records = Object.fromEntries(ADDITION.stars.map((c) => [calculationId(c), touched]))
    services.repository.save({ ...services.repository.load(), records })
    const { mission } = practising(services)

    for (let question = 0; question < 8; question++) {
      expect(ofKind(mission, 'practise').calculation.operator).toBe('subtract')
      mission.next()
    }
  })

  it('termine en nommant les paliers', () => {
    const { mission, services } = practising()
    for (let question = 0; question < 4; question++) {
      mission.answer(resultOf(ofKind(mission, 'practise').calculation))
      if (question === 3) services.clock.set(5)
      mission.next()
    }

    expect(ofKind(mission, 'done').warm.map(starName).toSorted()).toEqual([
      '− 18 à 39',
      '− 18 à 39, en passant 100',
      '− 8 ou 9',
      '− 8 ou 9, en passant 100',
    ])
  })
})
