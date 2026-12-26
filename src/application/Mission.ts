import { resultOf, type Calculation } from '../domain/calculation/Calculation'
import { calculationId, crossingTenAdditions } from '../domain/calculation/crossingTen'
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

export type Step =
  | { readonly kind: 'see'; readonly filled: number; readonly status: AnswerStatus }
  | { readonly kind: 'understand'; readonly calculation: Calculation }
  | {
      readonly kind: 'practise'
      readonly calculation: Calculation
      readonly status: AnswerStatus
      /** Vrai après une aide : la réponse ne compte plus. */
      readonly helped: boolean
    }
  | { readonly kind: 'help'; readonly calculation: Calculation }
  | {
      readonly kind: 'done'
      readonly lit: readonly Calculation[]
      readonly warm: readonly Calculation[]
    }

/** Déroulé d'une séance : voir, comprendre, s'exercer, faire le point. */
export class Mission {
  private readonly all = crossingTenAdditions()
  private readonly services: Services
  private readonly startedAt: number
  private readonly litAtStart: ReadonlySet<string>
  private readonly practised = new Map<string, Calculation>()
  private previousId: string | undefined
  private previousFilled: number | undefined
  private current: Step

  constructor(services: Services) {
    this.services = services
    this.startedAt = services.clock.now()
    this.litAtStart = new Set(this.all.map(calculationId).filter((id) => this.recordOf(id).lit))
    this.current = this.nextStep()
  }

  get step(): Step {
    return this.current
  }

  answer(value: number): void {
    const step = this.current
    if (step.kind === 'see' && step.status !== 'correct') {
      const status = value === 10 - step.filled ? 'correct' : 'incorrect'
      this.current = { ...step, status }
    }
    if (step.kind === 'practise' && step.status === 'answering') {
      const status = value === resultOf(step.calculation) ? 'correct' : 'incorrect'
      this.record(step.calculation, step.helped ? 'helped' : status)
      this.current = { ...step, status }
    }
  }

  showHelp(): void {
    if (this.current.kind !== 'practise') return
    this.current = { kind: 'help', calculation: this.current.calculation }
  }

  retry(): void {
    if (this.current.kind !== 'help') return
    const { calculation } = this.current
    this.current = { kind: 'practise', calculation, status: 'answering', helped: true }
  }

  next(): void {
    if (this.current.kind !== 'done') this.current = this.nextStep()
  }

  private nextStep(): Step {
    const { clock, repository } = this.services
    const phase = phaseAt(repository.load().duration, clock.now() - this.startedAt)
    if (phase === 'see') return { kind: 'see', filled: this.pickFilled(), status: 'answering' }
    if (phase === 'understand') return { kind: 'understand', calculation: this.pick() }
    if (phase === 'practise') {
      return { kind: 'practise', calculation: this.pick(), status: 'answering', helped: false }
    }
    return this.summary()
  }

  /** De 4 à 9 jetons, jamais deux fois le même nombre de suite. */
  private pickFilled(): number {
    const choices = [4, 5, 6, 7, 8, 9].filter((n) => n !== this.previousFilled)
    this.previousFilled = choices[Math.floor(this.services.random() * choices.length)]!
    return this.previousFilled
  }

  private pick(): Calculation {
    const { repository, clock, random } = this.services
    const calculation = pickCalculation(
      this.all,
      repository.load().records,
      clock.today(),
      this.previousId,
      random,
    )
    this.previousId = calculationId(calculation)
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
