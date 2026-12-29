import {
  calculationId,
  gapOf,
  inEitherOrder,
  pairKey,
  resultOf,
  type Calculation,
} from '../domain/calculation/Calculation'
import type { Strategy } from '../domain/calculation/strategy'
import { CATALOGUE, type Course } from '../domain/course/catalogue'
import { splitChoices, splitParts } from '../domain/exercise/splitChoices'
import { tenHunt, type TenHunt } from '../domain/exercise/tenHunt'
import {
  NEW_RECORD,
  recordOutcome,
  type CalculationRecord,
  type Outcome,
} from '../domain/mastery/CalculationRecord'
import { pickCalculation, type Random } from '../domain/session/pickCalculation'
import { phaseAt } from '../domain/session/sessionPlan'
import type { Clock, ProgressRepository } from './ports'

export interface Services {
  readonly repository: ProgressRepository
  readonly clock: Clock
  readonly random: Random
}

export type AnswerStatus = 'answering' | 'correct' | 'incorrect'
/**
 * `result` : 8 + 5 = ?   `missing` : 8 + ? = 13 pour une addition, 5 × ? = 40 pour une
 * multiplication, 9 + ? = 12 pour une soustraction dont on cherche ce qui manque.
 */
export type Format = 'result' | 'missing'

/** Un calcul et la stratégie de son parcours d'origine. */
export interface Exercise {
  readonly calculation: Calculation
  readonly strategy: Strategy
}

export type Step =
  | {
      readonly kind: 'placement'
      readonly calculation: Calculation
      readonly rank: number
      readonly total: number
    }
  | {
      readonly kind: 'tens'
      readonly numbers: TenHunt
      /** Les places des deux nombres qui font 10, une fois trouvés. */
      readonly pair: readonly [number, number] | undefined
      readonly status: AnswerStatus
    }
  | ({ readonly kind: 'understand' } & Exercise)
  | ({
      readonly kind: 'split'
      readonly choices: readonly number[]
      readonly chosen: number | undefined
      readonly status: AnswerStatus
    } & Exercise)
  | ({
      readonly kind: 'practise'
      readonly format: Format
      readonly status: AnswerStatus
      /** Vrai après une aide : la réponse ne compte plus. */
      readonly helped: boolean
    } & Exercise)
  | ({ readonly kind: 'help'; readonly format: Format } & Exercise)
  | {
      readonly kind: 'done'
      readonly lit: readonly Calculation[]
      readonly warm: readonly Calculation[]
    }

/** Un parcours plus petit que le test de départ y pose chacun de ses calculs une fois. */
const PLACEMENT_SIZE = 10
/** Les stratégies dont les calculs se posent aussi à trou. */
const ASKED_WITH_GAP: Record<Strategy, boolean> = {
  makeTen: true,
  downToTen: false,
  missingPart: true,
  halfOfTen: true,
  cutRows: true,
}
const RECENT_SIZE = 4
/** La part des questions de « s'exercer » données aux calculs d'un autre parcours. */
const REVISIT_RATE = 0.25

export const expectedAnswer = (calculation: Calculation, format: Format): number =>
  format === 'missing' ? gapOf(calculation).hidden : resultOf(calculation)

/**
 * Déroulé d'une séance : test de départ la première fois, puis voir (si le parcours l'a), comprendre,
 * s'exercer.
 */
export class Mission {
  private readonly course: Course
  private readonly revisited: readonly Course[]
  private readonly services: Services
  private readonly litAtStart: ReadonlySet<string>
  private readonly practised = new Map<string, Calculation>()
  private startedAt: number
  private askedAt: number
  private recentPairs: string[] = []
  private gapCandidatesAsked = 0
  private pictureWasLast = false
  private questions = 0
  private current: Step

  constructor(services: Services, course: Course) {
    this.services = services
    this.course = course
    this.revisited = course.revisits.map((id) => CATALOGUE[id])
    this.startedAt = services.clock.now()
    this.askedAt = this.startedAt
    // Toutes les étoiles, y compris celles des calculs d'un autre parcours.
    const recordedIds = Object.keys(services.repository.load().records)
    this.litAtStart = new Set(recordedIds.filter((id) => this.recordOf(id).lit))
    const progress = services.repository.load()
    services.repository.save({ ...progress, lastCourse: course.id })
    const toPlace = !progress.testedCourses.includes(course.id)
    this.current = toPlace ? this.placementStep(1) : this.nextStep()
  }

  get step(): Step {
    return this.current
  }

  /** Change à chaque nouvelle question. */
  get turn(): number {
    return this.questions
  }

  answer(value: number): void {
    const step = this.current
    if (step.kind === 'placement') this.answerPlacement(step, value)
    if (step.kind === 'tens' && step.pair && step.status !== 'correct') {
      const total = step.numbers.reduce((sum, n) => sum + n, 0)
      this.current = { ...step, status: value === total ? 'correct' : 'incorrect' }
    }
    if (step.kind === 'practise' && step.status === 'answering') {
      const right = value === expectedAnswer(step.calculation, step.format)
      const status = right ? 'correct' : 'incorrect'
      this.record(step.calculation, step.helped ? 'helped' : status)
      this.current = { ...step, status }
    }
  }

  choosePair(first: number, second: number): void {
    const step = this.current
    if (step.kind !== 'tens' || step.pair) return
    const found = first !== second && step.numbers[first]! + step.numbers[second]! === 10
    this.current = found
      ? { ...step, pair: [first, second], status: 'answering' }
      : { ...step, status: 'incorrect' }
  }

  chooseSplit(first: number): void {
    const step = this.current
    if (step.kind !== 'split' || step.status === 'correct') return
    const { toTen } = splitParts(step.calculation, step.strategy)
    const status = first === toTen ? 'correct' : 'incorrect'
    this.current = { ...step, chosen: first, status }
  }

  showHelp(): void {
    if (this.current.kind !== 'practise') return
    const { calculation, strategy, format } = this.current
    this.current = { kind: 'help', calculation, strategy, format }
  }

  retry(): void {
    if (this.current.kind !== 'help') return
    const { calculation, strategy, format } = this.current
    this.questions++
    this.current = {
      kind: 'practise',
      calculation,
      strategy,
      format,
      status: 'answering',
      helped: true,
    }
  }

  next(): void {
    if (this.current.kind !== 'done' && this.current.kind !== 'placement') {
      this.current = this.nextStep()
    }
  }

  private answerPlacement(step: Extract<Step, { kind: 'placement' }>, value: number): void {
    const fluent = this.services.clock.now() - this.askedAt <= this.course.fluentWithinMs
    if (fluent && value === resultOf(step.calculation)) this.record(step.calculation, 'correct')
    if (step.rank < step.total) {
      this.current = this.placementStep(step.rank + 1)
      return
    }
    const { repository, clock } = this.services
    const progress = repository.load()
    const testedCourses = [...progress.testedCourses, this.course.id]
    repository.save({ ...progress, testedCourses })
    this.startedAt = clock.now()
    this.current = this.nextStep()
  }

  private placementStep(rank: number): Step {
    this.questions++
    this.askedAt = this.services.clock.now()
    const { calculations } = this.course
    const calculation = this.pose(calculations[rank - 1]!)
    const total = Math.min(PLACEMENT_SIZE, calculations.length)
    return { kind: 'placement', calculation, rank, total }
  }

  private nextStep(): Step {
    const { clock, repository, random } = this.services
    const elapsedMs = clock.now() - this.startedAt
    const phase = phaseAt(repository.load().duration, elapsedMs, this.course.hasSee)
    this.questions++
    if (phase === 'see') {
      return { kind: 'tens', numbers: tenHunt(random), pair: undefined, status: 'answering' }
    }
    if (phase === 'understand') return this.understandStep()
    if (phase === 'practise') return this.practiseStep()
    return this.summary()
  }

  /**
   * L'image (fusée ou rectangle) pour découvrir un calcul ou quand il n'y a rien à découper, sinon
   * la découpe maligne.
   */
  private understandStep(): Step {
    const calculation = this.pose(this.pick())
    const { strategy } = this.course
    const choices = splitChoices(calculation, strategy, this.services.random)
    const discovering = !this.recordOf(calculationId(calculation)).touched && !this.pictureWasLast
    if (!choices || discovering) {
      this.pictureWasLast = true
      return { kind: 'understand', calculation, strategy }
    }
    this.pictureWasLast = false
    const status = 'answering'
    return { kind: 'split', calculation, strategy, choices, chosen: undefined, status }
  }

  private practiseStep(): Step {
    const revisited = this.pickRevisited()
    const { calculation, strategy } = revisited ?? this.ownExercise()
    // Une addition mêlée reste « 8 + 5 = ? » : à trou, elle se confondrait avec « 9 + ? = 12 ».
    const withGap = !revisited && ASKED_WITH_GAP[strategy]
    // Le calcul à trou se pose une fois sur deux.
    const missing = withGap && this.gapCandidatesAsked++ % 2 === 1
    const format = missing ? 'missing' : 'result'
    const status = 'answering'
    const posed = this.pose(calculation)
    return { kind: 'practise', calculation: posed, strategy, format, status, helped: false }
  }

  private ownExercise(): Exercise {
    return { calculation: this.pick(), strategy: this.course.strategy }
  }

  /** Environ une fois sur quatre, un calcul d'un autre parcours déjà réussi. */
  private pickRevisited(): Exercise | undefined {
    const candidates = this.revisited
      .flatMap((course) => course.calculations)
      .filter(
        (c) => this.recordOf(calculationId(c)).touched && !this.recentPairs.includes(pairKey(c)),
      )
    if (candidates.length === 0 || this.services.random() >= REVISIT_RATE) return undefined
    const calculation = this.pick(candidates)
    const origin = this.revisited.find((course) => course.calculations.includes(calculation))!
    return { calculation, strategy: origin.strategy }
  }

  private pick(all = this.course.calculations): Calculation {
    const { repository, clock, random } = this.services
    const calculation = pickCalculation(
      all,
      repository.load().records,
      clock.today(),
      this.recentPairs,
      random,
    )
    this.recentPairs = [...this.recentPairs, pairKey(calculation)].slice(-RECENT_SIZE)
    return calculation
  }

  /** Dans un sens tiré au sort quand les deux partagent une étoile. */
  private pose(calculation: Calculation): Calculation {
    return inEitherOrder(calculation, this.services.random)
  }

  private record(calculation: Calculation, outcome: Outcome): void {
    const { repository, clock } = this.services
    const id = calculationId(calculation)
    const progress = repository.load()
    const record = recordOutcome(this.recordOf(id), outcome, clock.today())
    repository.save({ ...progress, records: { ...progress.records, [id]: record } })
    this.practised.set(id, calculation)
  }

  private recordOf(id: string): CalculationRecord {
    return this.services.repository.load().records[id] ?? NEW_RECORD
  }

  private summary(): Step {
    const practised = [...this.practised]
    const lit = practised.filter(([id]) => this.recordOf(id).lit && !this.litAtStart.has(id))
    const warm = practised.filter(([id]) => this.recordOf(id).touched && !this.recordOf(id).lit)
    return { kind: 'done', lit: lit.map(([, c]) => c), warm: warm.map(([, c]) => c) }
  }
}
