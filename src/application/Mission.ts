import {
  calculationId,
  gapOf,
  pairKey,
  resultOf,
  type Calculation,
} from '../domain/calculation/Calculation'
import { strategyOf } from '../domain/calculation/strategy'
import type { Destination } from '../domain/destination/Destination'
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
 * `result` : 8 + 5 = ?   `missing` : 8 + ? = 13 pour une addition, 9 + ? = 12 pour une
 * soustraction dont on cherche ce qui manque.
 */
export type Format = 'result' | 'missing'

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
  | { readonly kind: 'understand'; readonly calculation: Calculation }
  | {
      readonly kind: 'split'
      readonly calculation: Calculation
      readonly choices: readonly number[]
      readonly chosen: number | undefined
      readonly status: AnswerStatus
    }
  | {
      readonly kind: 'practise'
      readonly calculation: Calculation
      readonly format: Format
      readonly status: AnswerStatus
      /** Vrai après une aide : la réponse ne compte plus. */
      readonly helped: boolean
    }
  | { readonly kind: 'help'; readonly calculation: Calculation; readonly format: Format }
  | {
      readonly kind: 'done'
      readonly lit: readonly Calculation[]
      readonly warm: readonly Calculation[]
    }

/** Un parcours plus petit que le test de départ y pose chacun de ses calculs une fois. */
const PLACEMENT_SIZE = 10
/** Où la progression note que le test de départ de chaque destination a été passé. */
const PLACEMENT_DONE = {
  addition: 'tested',
  subtraction: 'subtractionTested',
  missingPart: 'missingPartTested',
} as const
const RECENT_SIZE = 4
/** La part des questions de « s'exercer » données aux calculs d'une autre destination. */
const REVISIT_RATE = 0.25

export const expectedAnswer = (calculation: Calculation, format: Format): number =>
  format === 'missing' ? gapOf(calculation).hidden : resultOf(calculation)

/** Déroulé d'une séance : test de départ la première fois, puis voir, comprendre, s'exercer. */
export class Mission {
  private readonly destination: Destination
  private readonly all: readonly Calculation[]
  private readonly revisited: readonly Calculation[]
  private readonly services: Services
  private readonly litAtStart: ReadonlySet<string>
  private readonly practised = new Map<string, Calculation>()
  private startedAt: number
  private askedAt: number
  private recentPairs: string[] = []
  private gapCandidatesAsked = 0
  private rocketWasLast = false
  private questions = 0
  private current: Step

  constructor(services: Services, destination: Destination) {
    this.services = services
    this.destination = destination
    this.all = destination.calculations
    this.revisited = destination.revisited
    this.startedAt = services.clock.now()
    this.askedAt = this.startedAt
    // Toutes les étoiles, y compris celles des calculs d'une autre destination.
    const recordedIds = Object.keys(services.repository.load().records)
    this.litAtStart = new Set(recordedIds.filter((id) => this.recordOf(id).lit))
    const toPlace = !services.repository.load()[PLACEMENT_DONE[destination.id]]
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
    const status = first === splitParts(step.calculation).toTen ? 'correct' : 'incorrect'
    this.current = { ...step, chosen: first, status }
  }

  showHelp(): void {
    if (this.current.kind !== 'practise') return
    const { calculation, format } = this.current
    this.current = { kind: 'help', calculation, format }
  }

  retry(): void {
    if (this.current.kind !== 'help') return
    const { calculation, format } = this.current
    this.questions++
    this.current = { kind: 'practise', calculation, format, status: 'answering', helped: true }
  }

  next(): void {
    if (this.current.kind !== 'done' && this.current.kind !== 'placement') {
      this.current = this.nextStep()
    }
  }

  private answerPlacement(step: Extract<Step, { kind: 'placement' }>, value: number): void {
    const fluent = this.services.clock.now() - this.askedAt <= this.destination.fluentWithinMs
    if (fluent && value === resultOf(step.calculation)) this.record(step.calculation, 'correct')
    if (step.rank < step.total) {
      this.current = this.placementStep(step.rank + 1)
      return
    }
    const { repository, clock } = this.services
    repository.save({ ...repository.load(), [PLACEMENT_DONE[this.destination.id]]: true })
    this.startedAt = clock.now()
    this.current = this.nextStep()
  }

  private placementStep(rank: number): Step {
    this.questions++
    this.askedAt = this.services.clock.now()
    const calculation = this.all[rank - 1]!
    const total = Math.min(PLACEMENT_SIZE, this.all.length)
    return { kind: 'placement', calculation, rank, total }
  }

  private nextStep(): Step {
    const { clock, repository, random } = this.services
    const phase = phaseAt(repository.load().duration, clock.now() - this.startedAt)
    this.questions++
    if (phase === 'see') {
      return { kind: 'tens', numbers: tenHunt(random), pair: undefined, status: 'answering' }
    }
    if (phase === 'understand') return this.understandStep()
    if (phase === 'practise') return this.practiseStep()
    return this.summary()
  }

  /** La fusée pour découvrir un calcul, ou s'il n'y a rien à découper, sinon la découpe maligne. */
  private understandStep(): Step {
    const calculation = this.pick()
    const choices = splitChoices(calculation, this.services.random)
    const discovering = !this.recordOf(calculationId(calculation)).touched && !this.rocketWasLast
    if (!choices || discovering) {
      this.rocketWasLast = true
      return { kind: 'understand', calculation }
    }
    this.rocketWasLast = false
    return { kind: 'split', calculation, choices, chosen: undefined, status: 'answering' }
  }

  private practiseStep(): Step {
    const calculation = this.pickRevisited() ?? this.pick()
    const missing = this.asksWithGap(calculation) && this.gapCandidatesAsked++ % 2 === 1
    const format = missing ? 'missing' : 'result'
    return { kind: 'practise', calculation, format, status: 'answering', helped: false }
  }

  /**
   * Le calcul à trou se pose une fois sur deux, pour une addition sur la Lune et pour une
   * soustraction dont on cherche ce qui manque. Une addition mêlée reste « 8 + 5 = ? » : à trou,
   * elle se confondrait avec « 9 + ? = 12 ».
   */
  private asksWithGap(calculation: Calculation): boolean {
    if (calculation.operator !== this.destination.operator) return false
    return calculation.operator === 'add' || strategyOf(calculation) === 'missingPart'
  }

  /** Environ une fois sur quatre, un calcul d'une autre destination déjà réussi. */
  private pickRevisited(): Calculation | undefined {
    const candidates = this.revisited.filter(
      (c) => this.recordOf(calculationId(c)).touched && !this.recentPairs.includes(pairKey(c)),
    )
    if (candidates.length === 0 || this.services.random() >= REVISIT_RATE) return undefined
    return this.pick(candidates)
  }

  private pick(all = this.all): Calculation {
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
