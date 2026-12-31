import { gapOf, inEitherOrder, resultOf, type Calculation } from '../domain/calculation/Calculation'
import type { Strategy } from '../domain/calculation/strategy'
import { CATALOGUE, type Course } from '../domain/course/catalogue'
import { calculationFor, isTier, recentKey, starId, type Star } from '../domain/course/Star'
import { splitChoices, splitParts } from '../domain/exercise/splitChoices'
import { tenHunt, type TenHunt } from '../domain/exercise/tenHunt'
import {
  NEW_RECORD,
  recordOutcome,
  type CalculationRecord,
  type Outcome,
} from '../domain/mastery/CalculationRecord'
import { pickStar, type Random } from '../domain/session/pickStar'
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
  | ({
      readonly kind: 'placement'
      readonly rank: number
      readonly total: number
    } & Exercise)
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
      /** Un calcul tel qu'il a été posé, ou un palier. */
      readonly lit: readonly Star[]
      readonly warm: readonly Star[]
    }

/** Une étoile à travailler et la stratégie de son parcours d'origine. */
interface Drawn {
  readonly star: Star
  readonly strategy: Strategy
}

/** Un parcours plus petit que le test de départ y pose chacune de ses étoiles une fois. */
const PLACEMENT_SIZE = 10
/** Les stratégies dont les calculs se posent aussi à trou. */
const ASKED_WITH_GAP: Record<Strategy, boolean> = {
  makeTen: true,
  downToTen: false,
  missingPart: true,
  halfOfTen: true,
  cutRows: true,
  slideDigits: true,
  overshoot: false,
}
const RECENT_SIZE = 4
/** La part des questions de « s'exercer » données aux étoiles d'un autre parcours. */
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
  private readonly practised = new Map<string, Star>()
  private startedAt: number
  private askedAt: number
  /** L'étoile de la dernière question dont la réponse s'enregistre. */
  private askedStar!: Star
  private recentKeys: string[] = []
  /** Les questions qui pouvaient se poser à trou : par palier, et ensemble pour les calculs. */
  private readonly gapCandidatesAsked = new Map<string, number>()
  /** Le dernier nombre tiré, tous paliers réunis, pour ne pas le reposer aussitôt. */
  private lastDrawn: number | undefined
  /** Et celui de chaque palier, pour ne pas le lui redonner au tour suivant. */
  private readonly lastDrawnByTier = new Map<string, number>()
  private pictureWasLast = false
  private questions = 0
  private current: Step

  constructor(services: Services, course: Course) {
    this.services = services
    this.course = course
    this.revisited = course.revisits.map((id) => CATALOGUE[id])
    this.startedAt = services.clock.now()
    this.askedAt = this.startedAt
    // Toutes les étoiles, y compris celles d'un autre parcours.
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
    const { stars } = this.course
    const star = stars[rank - 1]!
    const total = Math.min(PLACEMENT_SIZE, stars.length)
    this.askedStar = star
    const { strategy } = this.course
    return { kind: 'placement', calculation: this.pose(star), strategy, rank, total }
  }

  private nextStep(): Step {
    const { clock, repository, random } = this.services
    const elapsedMs = clock.now() - this.startedAt
    const { hasSee, understandMinutes } = this.course
    const phase = phaseAt(repository.load().duration, elapsedMs, hasSee, understandMinutes)
    this.questions++
    if (phase === 'see') {
      return { kind: 'tens', numbers: tenHunt(random), pair: undefined, status: 'answering' }
    }
    if (phase === 'understand') return this.understandStep()
    if (phase === 'practise') return this.practiseStep()
    return this.summary()
  }

  /**
   * L'image (fusée, rectangle ou tableau) pour découvrir une étoile ou quand il n'y a rien à découper, sinon
   * la découpe maligne.
   */
  private understandStep(): Step {
    const star = this.pick()
    const calculation = this.pose(star)
    const { strategy } = this.course
    const choices = splitChoices(calculation, strategy, this.services.random)
    const discovering = !this.recordOf(starId(star)).touched && !this.pictureWasLast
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
    const { star, strategy } = revisited ?? this.ownExercise()
    // Une addition mêlée reste « 8 + 5 = ? » : à trou, elle se confondrait avec « 9 + ? = 12 ».
    const withGap = !revisited && ASKED_WITH_GAP[strategy]
    const format = withGap && this.nextAsksGap(star) ? 'missing' : 'result'
    const status = 'answering'
    this.askedStar = star
    const calculation = this.pose(star, format)
    return { kind: 'practise', calculation, strategy, format, status, helped: false }
  }

  /**
   * Le calcul à trou se pose une fois sur deux. Chaque palier a son compte : avec deux paliers qui
   * alternent, un compte commun donnerait toujours le trou au même.
   */
  private nextAsksGap(star: Star): boolean {
    const countKey = isTier(star) ? star.id : ''
    const asked = this.gapCandidatesAsked.get(countKey) ?? 0
    this.gapCandidatesAsked.set(countKey, asked + 1)
    return asked % 2 === 1
  }

  private ownExercise(): Drawn {
    return { star: this.pick(), strategy: this.course.strategy }
  }

  /** Environ une fois sur quatre, une étoile d'un autre parcours déjà réussie. */
  private pickRevisited(): Drawn | undefined {
    const candidates = this.revisited
      .flatMap((course) => course.stars)
      .filter(
        (star) => this.recordOf(starId(star)).touched && !this.recentKeys.includes(recentKey(star)),
      )
    if (candidates.length === 0 || this.services.random() >= REVISIT_RATE) return undefined
    const star = this.pick(candidates)
    const origin = this.revisited.find((course) => course.stars.includes(star))!
    return { star, strategy: origin.strategy }
  }

  private pick(all = this.course.stars): Star {
    const { repository, clock, random } = this.services
    const star = pickStar(all, repository.load().records, clock.today(), this.recentKeys, random)
    this.recentKeys = [...this.recentKeys, recentKey(star)].slice(-RECENT_SIZE)
    return star
  }

  /**
   * Le calcul à poser, dans un sens tiré au sort quand les deux partagent une étoile. Le trou d'un
   * palier porte toujours sur le nombre qui n'est pas tiré : il garde alors le sens de sa famille.
   */
  private pose(star: Star, format: Format = 'result'): Calculation {
    const { random } = this.services
    if (!isTier(star)) return inEitherOrder(calculationFor(star, random), random)
    const avoid = [this.lastDrawn, this.lastDrawnByTier.get(star.id)].filter(
      (number) => number !== undefined,
    )
    const calculation = calculationFor(star, random, avoid)
    this.lastDrawn = calculation.left
    this.lastDrawnByTier.set(star.id, calculation.left)
    return format === 'missing' ? calculation : inEitherOrder(calculation, random)
  }

  private record(calculation: Calculation, outcome: Outcome): void {
    const { repository, clock } = this.services
    const star = this.askedStar
    const id = starId(star)
    const progress = repository.load()
    const record = recordOutcome(this.recordOf(id), outcome, clock.today())
    repository.save({ ...progress, records: { ...progress.records, [id]: record } })
    // Un calcul s'annonce dans le sens où il a été posé, un palier par son nom.
    this.practised.set(id, isTier(star) ? star : calculation)
  }

  private recordOf(id: string): CalculationRecord {
    return this.services.repository.load().records[id] ?? NEW_RECORD
  }

  private summary(): Step {
    const practised = [...this.practised]
    const lit = practised.filter(([id]) => this.recordOf(id).lit && !this.litAtStart.has(id))
    const warm = practised.filter(([id]) => this.recordOf(id).touched && !this.recordOf(id).lit)
    return { kind: 'done', lit: lit.map(([, s]) => s), warm: warm.map(([, s]) => s) }
  }
}
