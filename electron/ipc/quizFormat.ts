/**
 * Reads quiz questions written in the Boise State eCampus quiz template format.
 *
 * The format, as the "Quiz Formatting Tool Example Doc" templates write it:
 *
 *     Points: 2
 *     Type: MA
 *     3) Which of these are primary colors?
 *     *a) Red
 *     b) Green
 *     *c) Blue
 *
 *   - `Points:` and `Type:` lines come BEFORE the question they belong to, in either order.
 *   - A question starts with its number and a parenthesis: `3)`. The templates write `#)`.
 *   - Choices are a letter and a parenthesis: `a)`. An asterisk directly before the letter marks a
 *     correct answer: `*a)`.
 *   - No `Type:` line means multiple choice, or true/false when the only choices are True and False.
 *   - Type codes: MA (multiple answer), E (essay / short answer), F (fill in the blank),
 *     MT (matching, `a) Answer = Match`), File (file upload), MD (multiple dropdowns),
 *     Categorize, Numeric, Text only. Ordering is accepted too, for New Quizzes.
 *   - `(manual build)` after a type is the template's note that the old generator could not build
 *     it. It is recorded, not required.
 *
 * Deliberately forgiving about the things people type differently — `1.` for `1)`, `A)` for `a)`,
 * spacing, a space between `*` and the letter — and strict about the things that change what
 * students see: which answer is correct, how many points, what type. Anything it is unsure of is
 * reported as an issue on the line it came from rather than guessed.
 *
 * Pure: no Electron, no network. The input is the document already turned into lines (docLines.ts).
 */
import type {
  Answer,
  DocLine,
  Issue,
  NumericAnswer,
  ParseResult,
  Question,
  QuestionType,
  QuizEngine,
} from './quizModel'
import { canBuild } from './quizPayloads'

// ─── Line patterns ─────────────────────────────────────────────────────────────

const POINTS_RE = /^points?\s*[:=]\s*(.*)$/i
const TYPE_RE = /^(?:question\s+)?type\s*:\s*(.*)$/i
/** `3) Question`, `3. Question`, `#) Question`. */
const QUESTION_RE = /^(\d{1,4}|#)\s*[).]\s*(.*)$/
/** `a) Answer`, `*a) Answer`, `* a) Answer`, `A. Answer`. */
const ANSWER_RE = /^(\*?)\s*([a-zA-Z])\s*[).]\s+(.*)$/
/** The same, with nothing after the letter: an answer left blank. */
const EMPTY_ANSWER_RE = /^(\*?)\s*([a-zA-Z])\s*[).]\s*$/
const TEXT_TO_DISPLAY_RE = /^text\s+to\s+display\s*:\s*(.*)$/i
const DROPDOWN_VAR_RE = /^\[([^\]]+)\]$/
const DISTRACTORS_RE = /^additional\s+distractors?\s*(?:\(optional\))?\s*:?\s*$/i
// The template's blocks for New Quizzes types that have no Type line (and Canvas Extractor Tools
// writes them the same way): [ordering] … [ordering], [stimulus] … [stimulus], [hot spot].
const ORDERING_OPEN_RE = /^\[ordering\]\s*(\d{1,4}|#)\s*[).]\s*(.*)$/i
const ORDERING_CLOSE_RE = /^\[ordering\]$/i
const ORDER_ITEM_RE = /^(?:\d{1,3}\s*[.)]|[a-z]\s*\))\s+(.+)$/i
const STIMULUS_RE = /^\[stimulus\]\s*(.*)$/i
const HOT_SPOT_RE = /^\[hot\s*spot\]\s*(\d{1,4}|#)\s*[).]\s*(.*)$/i
const HOT_SPOT_AREA_RE = /^\[hot\s*spot\s+area\]/i
// The template's Feedback lines. "Feedback for this answer:" is how the extractor labels a numeric answer's.
const FEEDBACK_ANSWER_RE = /^feedback\s+for\s+answer\s+([a-z])\s*:\s*(.*)$/i
const FEEDBACK_ANSWER_TEXT_RE = /^feedback\s+for\s+answer\s+[“"](.+?)[”"]\s*:\s*(.*)$/i
const FEEDBACK_THIS_RE = /^feedback\s+for\s+this\s+answer\s*:\s*(.*)$/i
const FEEDBACK_QUESTION_RE = /^(general|correct\s+answer|incorrect\s+answer)\s+feedback\s*:\s*(.*)$/i
/** "Quiz type: Survey" under the quiz title: no answer needs an asterisk, and it is created as a survey. */
const QUIZ_TYPE_RE = /^quiz\s+type\s*:\s*(.*)$/i
/** Notes Canvas Extractor Tools writes into a quiz: questions it could not bring across. */
const EXTRACTOR_NOTES = [
  /^(?:\d+|at least \d+|some) questions? in the .+ new quiz (?:was|were) stored in item banks\b/i,
  /^canvas says students get \d+ questions? in this quiz but returned only\b/i,
  /^canvas did not return this (?:classic|new) quiz/i,
  /^note:\s*\d+ questions? (?:was|were) skipped\b/i,
  /^this is an? ".*" question, which the app cannot write out yet\b/i,
]
/** "[image: a cell]" or "[equation: x^2]": Canvas Extractor Tools' mark where the question had one. */
const MEDIA_RE = /\[(image|equation)(?::\s*([^\][\n]{0,500}))?\]/gi
/** Canvas's own placeholder for an answer slot left empty. */
const EMPTY_SLOT_RE = /^no answer text provided\.?$/i
const CATEGORY_RE = /^([^:=]{1,80}):\s*(.*)$/
const CHOOSE_ONE_RE = /^choose\s+(?:1|one)\s*:?\s*$/i
const REQUIREMENT_RE = /^requirement\s*:\s*(.*)$/i
const KEY_VALUE_RE = /^([a-z+/\- ]+?)\s*=\s*(.*)$/i
/**
 * A question written some other way: "Question 3:", "Q3.", "3:", "3 -". The template wants "3)".
 * Such a line is a problem to fix, never a note to skip: skipping it would silently drop a question.
 */
const OFF_TEMPLATE_QUESTION_RE = /^(?:(?:question|q)\s*#?\s*\d{1,4}\b|\d{1,4}\s*(?::(?!\d)|\s-)\s*\S)/i
const OFF_TEMPLATE_MESSAGE =
  'This looks like a question, but it is not in the template format ("3) Question"), so it was not read. The automatic fixes can usually rewrite it.'
const CALCULATOR_RE = /^show\s+(?:on[-\s]?screen\s+)?calculator\s*:?\s*(.*)$/i
const FILE_LIMIT_RE = /^limit\s+(?:the\s+)?(?:file\s+number|number\s+of\s+files)\s*:\s*(.*)$/i
const FILE_TYPES_RE = /^restrict\s+file\s+types?\s*:\s*(.*)$/i

/** Type codes and the spellings people actually use for them. Compared lower case. */
const TYPE_CODES: Record<string, QuestionType> = {
  mc: 'multiple_choice',
  'multiple choice': 'multiple_choice',
  tf: 'true_false',
  't/f': 'true_false',
  'true/false': 'true_false',
  'true false': 'true_false',
  'true or false': 'true_false',
  ma: 'multiple_answers',
  'multiple answer': 'multiple_answers',
  'multiple answers': 'multiple_answers',
  e: 'essay',
  sa: 'essay',
  essay: 'essay',
  'short answer': 'essay',
  'essay/short answer': 'essay',
  f: 'fill_in_blank',
  fib: 'fill_in_blank',
  'fill in the blank': 'fill_in_blank',
  'fill in blank': 'fill_in_blank',
  'fill-in-the-blank': 'fill_in_blank',
  mt: 'matching',
  matching: 'matching',
  file: 'file_upload',
  'file upload': 'file_upload',
  md: 'multiple_dropdowns',
  'multiple dropdowns': 'multiple_dropdowns',
  'multiple dropdown': 'multiple_dropdowns',
  dropdowns: 'multiple_dropdowns',
  categorize: 'categorization',
  categorization: 'categorization',
  numeric: 'numeric',
  numerical: 'numeric',
  ordering: 'ordering',
  order: 'ordering',
  'text only': 'text_only',
  text: 'text_only',
  'hot spot': 'hot_spot',
}

/** How the preview and messages name each type. */
export const TYPE_LABELS: Record<QuestionType, string> = {
  multiple_choice: 'Multiple choice',
  true_false: 'True/false',
  multiple_answers: 'Multiple answer',
  essay: 'Essay',
  fill_in_blank: 'Fill in the blank',
  matching: 'Matching',
  file_upload: 'File upload',
  multiple_dropdowns: 'Multiple dropdowns',
  categorization: 'Categorization',
  numeric: 'Numeric',
  ordering: 'Ordering',
  text_only: 'Text only',
  hot_spot: 'Hot spot',
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

/** Non-breaking and zero-width spaces come in from Docs and Word and break every pattern above. */
function clean(text: string): string {
  return text
    .replace(/[   ]/g, ' ')
    .replace(/[​‌‍﻿]/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim()
}

function parseType(raw: string): { type: QuestionType | null; manual: boolean; code: string } {
  const manual = /manual\s*build/i.test(raw)
  const code = raw.replace(/\(.*?\)/g, '').replace(/[.:]+$/, '').trim()
  return { type: TYPE_CODES[code.toLowerCase()] ?? null, manual, code }
}

/** A number, or null for a blank or the template's "#" placeholder. */
function parseNumber(raw: string): number | null {
  const m = raw.replace(/,/g, '').match(/-?\d+(?:\.\d+)?/)
  return m ? Number(m[0]) : null
}

function blankQuestion(line: number): Question {
  return {
    type: 'multiple_choice',
    number: null,
    points: null,
    text: '',
    answers: [],
    matches: [],
    distractors: [],
    dropdowns: [],
    categories: [],
    numeric: null,
    numericMore: [],
    fileUpload: null,
    blanks: [],
    feedback: {},
    markedManualBuild: false,
    line,
  }
}

function isTrueFalsePair(answers: Answer[]): boolean {
  if (answers.length !== 2) return false
  const texts = answers.map((a) => a.text.toLowerCase().replace(/[.!]$/, '')).sort()
  return texts[0] === 'false' && texts[1] === 'true'
}

// ─── Parser ────────────────────────────────────────────────────────────────────

interface Pending {
  points: { raw: string; line: number } | null
  type: { raw: string; line: number } | null
}

interface Draft {
  q: Question
  /** The Type: line named a type; when null the type is worked out from the answers. */
  declared: QuestionType | null
  pointsRaw: string | null
  /** Text lines are still being added to the question, not yet to its answers. */
  inStem: boolean
  /**
   * Numeric: one entry per "Requirement:" line, with the "key = value" lines under it. The template
   * lists all four requirements; the one the developer filled in is the one used.
   */
  numericBlocks: Array<{ kind: string; fields: Record<string, string>; line: number }>
  /** Categorization and matching: lines after "Additional Distractors" are distractors. */
  inDistractors: boolean
  /** Inside one of the template's tagged blocks. */
  block?: 'ordering' | 'stimulus' | 'hot_spot'
  /** The feedback the last line added to, so a feedback that runs over several lines stays whole. */
  feedbackTo?: (more: string) => void
}

/**
 * Read every question in `lines`.
 *
 * Accepts plain strings too, which is what the tests and the text box use.
 */
export function parseQuiz(input: Array<DocLine | string>): ParseResult {
  const lines: DocLine[] = input.map((l) =>
    typeof l === 'string' ? { text: l, bold: false, bullet: false, heading: false } : l,
  )
  const questions: Question[] = []
  const issues: Issue[] = []
  let pending: Pending = { points: null, type: null }
  let draft: Draft | null = null

  const issue = (severity: Issue['severity'], message: string, line: number, question: number | null, canvasTodo?: boolean) =>
    issues.push(canvasTodo ? { severity, message, line, question, canvasTodo } : { severity, message, line, question })

  // "Quiz type: Survey" above the first question makes this a survey: read it first, so every
  // question is checked as a survey question. Further down it is a mistake, not a setting: one stray
  // line must not turn a graded quiz into a survey.
  let survey: ParseResult['survey']
  const firstQuestion = lines.findIndex((l) => !l.heading && (QUESTION_RE.test(clean(l.text)) || ORDERING_OPEN_RE.test(clean(l.text)) || HOT_SPOT_RE.test(clean(l.text))))
  for (const [at, l] of lines.entries()) {
    const m = clean(l.text).match(QUIZ_TYPE_RE)
    if (!m || l.heading) continue
    if (firstQuestion >= 0 && at > firstQuestion) {
      issues.push({ severity: 'error', message: '"Quiz type:" has to go under the quiz title, above the first question. Move this line up, or delete it.', line: at, question: null })
      continue
    }
    if (/^graded\s+survey$/i.test(m[1].trim())) survey = 'graded_survey'
    else if (/^survey$/i.test(m[1].trim())) survey = 'survey'
  }

  const finish = () => {
    if (!draft) return
    const index = questions.length
    questions.push(finalize(draft, (sev, msg, line, todo) => issue(sev, msg, line, index, todo), survey))
    draft = null
  }

  lines.forEach((raw, i) => {
    const text = clean(raw.text)
    // A feedback runs on only into the line straight after it: an empty line, or any line read as
    // something else, ends it.
    const carry = draft?.feedbackTo
    if (draft) draft.feedbackTo = undefined
    if (!text) return

    // Headings are section titles ("Multiple Choice Template:", "Module 3 Quiz"), never content —
    // except "Question 3" typed as a heading, which is a question in another format.
    if (raw.heading) {
      if (OFF_TEMPLATE_QUESTION_RE.test(text)) issue('error', OFF_TEMPLATE_MESSAGE, i, draft ? questions.length : null)
      return
    }

    // "=== End of Quiz ===" closes a quiz in the eCampus template: nothing to read, nothing wrong.
    if (/^=+\s*end\s+of\s+quiz\s*=+$/i.test(text)) {
      finish()
      return
    }

    // "Quiz type: Survey": read above, before any question.
    if (QUIZ_TYPE_RE.test(text)) return

    // A note from Canvas Extractor Tools about questions it could not bring across: something to
    // do in Canvas, listed in step 3, never part of a question.
    if (EXTRACTOR_NOTES.some((re) => re.test(text))) {
      issue('warning', text, i, null, true)
      return
    }

    // Inside one of the template's tagged blocks.
    if (draft?.block && draft.block !== 'hot_spot' && endsOpenBlock(draft, text)) {
      // The closing tag is missing: end the block here rather than fold the rest of the quiz into it.
      const tag = draft.block === 'ordering' ? '[ordering]' : '[stimulus]'
      issue('error', `This ${tag} block has no closing ${tag} line, so it was ended at the next question. Add ${tag} on its own line where the block ends.`, draft.q.line, questions.length)
      finish()
    }
    if (draft?.block === 'ordering') {
      if (ORDERING_CLOSE_RE.test(text)) {
        finish()
        return
      }
      const item = text.match(ORDER_ITEM_RE)
      if (item && !FEEDBACK_QUESTION_RE.test(text)) {
        draft.inStem = false
        draft.q.answers.push({ text: item[1].trim(), correct: true })
        return
      }
    } else if (draft?.block === 'stimulus') {
      if (/^\[stimulus\]$/i.test(text)) finish()
      else draft.q.text = joinText(draft.q.text, text)
      return
    } else if (draft?.block === 'hot_spot' && HOT_SPOT_AREA_RE.test(text)) {
      return // the area is drawn on the image in Canvas
    }

    const ordering = text.match(ORDERING_OPEN_RE)
    const hotSpot = ordering ? null : text.match(HOT_SPOT_RE)
    if (ordering || hotSpot) {
      finish()
      const m = (ordering ?? hotSpot)!
      draft = startQuestion(i, ['', m[1], m[2]] as unknown as RegExpMatchArray, pending, (sev, msg, line) => issue(sev, msg, line, questions.length))
      draft.declared = ordering ? 'ordering' : 'hot_spot'
      draft.block = ordering ? 'ordering' : 'hot_spot'
      pending = { points: null, type: null }
      return
    }
    const stimulus = text.match(STIMULUS_RE)
    if (stimulus) {
      // A passage shown before the questions about it: built as a text item. The Points and Type
      // lines read so far belong to the next question, so they are kept for it.
      finish()
      draft = startQuestion(i, ['', '#', stimulus[1]] as unknown as RegExpMatchArray, { points: null, type: null }, (sev, msg, line) =>
        issue(sev, msg, line, questions.length),
      )
      draft.declared = 'text_only'
      draft.block = 'stimulus'
      return
    }

    // The template's Feedback lines.
    if (draft) {
      const d: Draft = draft
      const fbAnswer = text.match(FEEDBACK_ANSWER_RE)
      const fbText = fbAnswer ? null : text.match(FEEDBACK_ANSWER_TEXT_RE)
      const fbQuestion = text.match(FEEDBACK_QUESTION_RE)
      if (fbAnswer || fbText) {
        const target = fbAnswer ? answerFor(d.q, fbAnswer[1]) : [...d.q.answers, ...d.q.blanks.flatMap((b) => b.answers)].find((a) => a.text === fbText![1])
        if (!target) {
          issue('warning', `This feedback names an answer the question does not have, so it was left out: "${shorten(text)}". Check the letter matches the answer.`, i, questions.length)
          return
        }
        target.feedback = (fbAnswer ?? fbText)![2].trim()
        d.feedbackTo = (more) => (target.feedback = joinText(target.feedback ?? '', more))
        return
      }
      if (fbQuestion) {
        const key = /^general/i.test(fbQuestion[1]) ? 'general' : /^incorrect/i.test(fbQuestion[1]) ? 'incorrect' : 'correct'
        d.q.feedback[key] = fbQuestion[2].trim()
        d.feedbackTo = (more) => (d.q.feedback[key] = joinText(d.q.feedback[key] ?? '', more))
        return
      }
      if (FEEDBACK_THIS_RE.test(text)) {
        issue('warning', 'The app cannot upload feedback for one numeric answer. Add it to the question in Canvas after uploading.', i, questions.length, true)
        return
      }
    }

    const pointsMatch = text.match(POINTS_RE)
    if (pointsMatch) {
      if (pending.points) issue('warning', 'Two Points lines in a row. The second one is used.', i, null)
      pending.points = { raw: pointsMatch[1], line: i }
      return
    }

    const typeMatch = text.match(TYPE_RE)
    if (typeMatch) {
      if (pending.type) issue('warning', 'Two Type lines in a row. The second one is used.', i, null)
      pending.type = { raw: typeMatch[1], line: i }
      return
    }

    // A text-only item has no number: the template writes "Type: Text only" then "Text to display:".
    const displayMatch = text.match(TEXT_TO_DISPLAY_RE)
    if (displayMatch && (!draft || draft.declared !== 'text_only' || pending.type)) {
      finish()
      pending.type ??= { raw: 'Text only', line: i }
      draft = startQuestion(i, ['', '#', displayMatch[1]] as unknown as RegExpMatchArray, pending, (sev, msg, line) =>
        issue(sev, msg, line, questions.length),
      )
      if (draft.declared !== 'text_only') draft.declared = 'text_only'
      pending = { points: null, type: null }
      return
    }

    const questionMatch = text.match(QUESTION_RE)
    if (questionMatch) {
      finish()
      draft = startQuestion(i, questionMatch, pending, (sev, msg, line) => issue(sev, msg, line, questions.length))
      pending = { points: null, type: null }
      return
    }

    if (!draft) {
      // Text before the first question: instructions, a title, notes to the developer. Not quiz
      // content — unless it is a question in another format, which must not vanish unnoticed.
      if (OFF_TEMPLATE_QUESTION_RE.test(text)) issue('error', OFF_TEMPLATE_MESSAGE, i, null)
      return
    }

    absorbLine(draft, text, raw, i, (sev, msg, line) => issue(sev, msg, line, questions.length), carry)
  })

  finish()

  if (pending.points || pending.type) {
    const at = (pending.type ?? pending.points)!.line
    issue('warning', 'This Points or Type line comes after the last question, so it belongs to no question.', at, null)
  }
  if (questions.length === 0) {
    issue(
      'error',
      'No questions found. Each question needs a number and a parenthesis in front of it, like "1) What is…".',
      0,
      null,
    )
  }

  return survey ? { questions, issues, survey } : { questions, issues }
}

type Report = (severity: Issue['severity'], message: string, line: number, canvasTodo?: boolean) => void

function startQuestion(i: number, m: RegExpMatchArray, pending: Pending, report: Report): Draft {
  const q = blankQuestion(i)
  q.number = m[1] === '#' ? null : Number(m[1])
  q.text = m[2]

  let declared: QuestionType | null = null
  if (pending.type) {
    const parsed = parseType(pending.type.raw)
    q.markedManualBuild = parsed.manual
    if (parsed.type) declared = parsed.type
    else
      report(
        'error',
        `"Type: ${parsed.code}" is not a question type the app knows. ` +
          'Use MA, E, F, MT, File, MD, Categorize, Numeric, Ordering or Text only, or remove the line for multiple choice.',
        pending.type.line,
      )
  }

  return {
    q,
    declared,
    pointsRaw: pending.points ? pending.points.raw : null,
    inStem: true,
    numericBlocks: [],
    inDistractors: false,
  }
}

/** The letter each answer was written with ("c" for "c) Paris"), kept apart from the answer itself. */
const LETTERS = new WeakMap<Answer, string>()
function lettered(a: Answer, letter: string): Answer {
  LETTERS.set(a, letter.toLowerCase())
  return a
}

/**
 * Where a "Feedback for answer c:" line belongs: the answer written as c) in the current blank, or in
 * the question. By the letter, not the position, so a skipped or missing letter cannot move it.
 */
function answerFor(q: Question, letter: string): Answer | undefined {
  const list = q.blanks.length > 0 ? q.blanks[q.blanks.length - 1].answers : q.type === 'multiple_dropdowns' ? [] : q.answers
  return list.find((a) => LETTERS.get(a) === letter.toLowerCase())
}

/**
 * Whether `text` cannot belong to the open [ordering] or [stimulus] block: a Points or Type line,
 * another block, or (once an ordering block has its items) a question. Then its closing tag is missing.
 */
function endsOpenBlock(draft: Draft, text: string): boolean {
  if (POINTS_RE.test(text) || TYPE_RE.test(text) || ORDERING_OPEN_RE.test(text) || HOT_SPOT_RE.test(text)) return true
  // A correct-answer mark: ordering items and passages never have one.
  if (/^\*\s*[a-z]\s*[).]/i.test(text)) return true
  // Ordering items and passages can be numbered too, so a numbered line ends the block only when it
  // reads as a question: it ends in a question mark (after the items, for an ordering block).
  if (draft.block === 'ordering' && draft.q.answers.length === 0) return false
  return QUESTION_RE.test(text) && /\?\s*$/.test(text)
}

/** A line that is plainly part of the question's content, never more of a feedback. */
function isContentLine(draft: Draft, text: string): boolean {
  return (
    ANSWER_RE.test(text) || EMPTY_ANSWER_RE.test(text) || DROPDOWN_VAR_RE.test(text) || DISTRACTORS_RE.test(text) ||
    REQUIREMENT_RE.test(text) || CHOOSE_ONE_RE.test(text) || (draft.declared === 'categorization' && CATEGORY_RE.test(text))
  )
}

function absorbLine(draft: Draft, text: string, raw: DocLine, i: number, report: Report, feedbackTo?: (more: string) => void): void {
  const { q, declared } = draft
  // A feedback that runs over more than one line: before anything else reads the line as content.
  if (feedbackTo && !isContentLine(draft, text)) {
    feedbackTo(text)
    draft.feedbackTo = feedbackTo
    return
  }

  // Type-specific blocks first: their lines would otherwise read as question text.
  switch (declared) {
    case 'text_only': {
      const m = text.match(TEXT_TO_DISPLAY_RE)
      q.text = m ? joinText(q.text, m[1]) : joinText(q.text, text)
      return
    }
    case 'multiple_dropdowns': {
      const v = text.match(DROPDOWN_VAR_RE)
      if (v) {
        draft.inStem = false
        q.dropdowns.push({ variable: v[1].trim(), options: [] })
        return
      }
      if (!draft.inStem) {
        const current = q.dropdowns[q.dropdowns.length - 1]
        const starred = text.startsWith('*')
        current.options.push({ text: text.replace(/^\*\s*/, ''), correct: starred })
        return
      }
      break
    }
    case 'fill_in_blank': {
      // Several blanks: a [blank1] line, then that blank's answers.
      const v = text.match(DROPDOWN_VAR_RE)
      if (v) {
        draft.inStem = false
        q.blanks.push({ name: v[1].trim(), answers: [] })
        return
      }
      const a = q.blanks.length > 0 ? text.match(ANSWER_RE) : null
      if (a) {
        q.blanks[q.blanks.length - 1].answers.push(lettered({ text: a[3].trim(), correct: a[1] === '*' }, a[2]))
        return
      }
      break
    }
    case 'matching': {
      if (DISTRACTORS_RE.test(text)) {
        draft.inStem = false
        draft.inDistractors = true
        return
      }
      if (draft.inDistractors) {
        q.distractors.push(stripBullet(text))
        return
      }
      break
    }
    case 'categorization': {
      if (DISTRACTORS_RE.test(text)) {
        draft.inStem = false
        draft.inDistractors = true
        return
      }
      if (draft.inDistractors) {
        q.distractors.push(stripBullet(text))
        return
      }
      const c = text.match(CATEGORY_RE)
      if (c && !raw.bullet) {
        draft.inStem = false
        q.categories.push({ name: c[1].trim(), description: c[2].trim(), items: [] })
        return
      }
      if (!draft.inStem) {
        q.categories[q.categories.length - 1].items.push(stripBullet(text))
        return
      }
      break
    }
    case 'numeric': {
      if (CHOOSE_ONE_RE.test(text)) {
        draft.inStem = false
        return
      }
      const r = text.match(REQUIREMENT_RE)
      if (r) {
        draft.inStem = false
        draft.numericBlocks.push({ kind: r[1].trim().toLowerCase(), fields: {}, line: i })
        return
      }
      const kv = text.match(KEY_VALUE_RE)
      if (kv && draft.numericBlocks.length > 0) {
        draft.numericBlocks[draft.numericBlocks.length - 1].fields[kv[1].trim().toLowerCase()] = kv[2].trim()
        return
      }
      break
    }
    case 'file_upload': {
      const calc = text.match(CALCULATOR_RE)
      const limit = text.match(FILE_LIMIT_RE)
      const types = text.match(FILE_TYPES_RE)
      if (calc || limit || types) {
        draft.inStem = false
        q.fileUpload ??= { showCalculator: false, fileLimit: null, fileTypes: [] }
        if (calc) q.fileUpload.showCalculator = !/^(no|false|off)$/i.test(calc[1].trim())
        if (limit) q.fileUpload.fileLimit = parseNumber(limit[1])
        if (types)
          q.fileUpload.fileTypes = types[1]
            .split(/[,;\s]+/)
            .map((t) => t.replace(/^\./, '').toLowerCase())
            .filter(Boolean)
        return
      }
      break
    }
  }

  const answer = text.match(ANSWER_RE)
  if (answer) {
    draft.inStem = false
    let body = answer[3].trim()
    let correct = answer[1] === '*'
    // "a) *Answer" or "a)* Answer": the asterisk is on the wrong side of the letter.
    if (!correct && body.startsWith('*')) {
      correct = true
      body = body.replace(/^\*\s*/, '')
      report('warning', 'The * is after the letter. It is read as marking the correct answer; the template puts it before the letter, like *a).', i)
    }
    q.answers.push(lettered({ text: body, correct }, answer[2]))
    return
  }

  if (EMPTY_ANSWER_RE.test(text)) {
    draft.inStem = false
    report('error', 'This answer choice is empty. Type the choice after the letter, or delete the line.', i)
    return
  }

  if (draft.inStem) {
    q.text = joinText(q.text, text)
    return
  }

  if (OFF_TEMPLATE_QUESTION_RE.test(text)) report('error', OFF_TEMPLATE_MESSAGE, i)
  else report('warning', `This line was not understood and was left out: "${shorten(text)}". Rewrite it in the template format, or delete it if it is not part of the question.`, i)
}

function hasNumericValues(fields: Record<string, string>): boolean {
  return Object.values(fields).some((v) => parseNumber(v) !== null)
}

function stripBullet(text: string): string {
  return text.replace(/^[•●○■\-–]\s*/, '').trim()
}

function joinText(a: string, b: string): string {
  if (!a) return b
  if (!b) return a
  return `${a}\n${b}`
}

function shorten(text: string): string {
  return text.length > 60 ? `${text.slice(0, 57)}…` : text
}

// ─── Finishing a question: settle its type and check it ────────────────────────

function finalize(draft: Draft, report: Report, survey?: ParseResult['survey']): Question {
  const { q, declared } = draft
  const at = q.line

  // Points.
  if (draft.pointsRaw === null) {
    if (declared !== 'text_only') report('warning', 'No Points line. It will be worth 1 point.', at)
  } else {
    const n = parseNumber(draft.pointsRaw)
    if (n === null) {
      if (declared !== 'text_only')
        report('warning', `Points says "${draft.pointsRaw.trim() || '(blank)'}", which is not a number. It will be worth 1 point.`, at)
    } else if (n < 0) {
      report('error', 'Points cannot be negative. Change it to 0 or more.', at)
    } else {
      q.points = n
    }
  }

  // Type: as declared, otherwise multiple choice or true/false from the answers.
  if (declared) q.type = declared
  else q.type = isTrueFalsePair(q.answers) ? 'true_false' : 'multiple_choice'

  const stem = q.text.trim()
  if (!stem || /^question(?: or statement)?$/i.test(stem)) {
    if (q.type !== 'text_only') report(stem ? 'warning' : 'error', stem ? 'The question still says "Question" from the template.' : 'This question has no question text.', at)
  }

  // Canvas's own "No answer text provided." placeholder is an empty slot, not an answer.
  const slots = q.answers.filter((a) => EMPTY_SLOT_RE.test(a.text.trim()))
  if (slots.length > 0 && ['multiple_choice', 'multiple_answers', 'true_false'].includes(q.type)) {
    q.answers = q.answers.filter((a) => !slots.includes(a))
    report('warning', 'Canvas had an empty answer slot here (“No answer text provided.”). It was left out.', at)
    if (q.type === 'true_false' && !isTrueFalsePair(q.answers)) q.type = 'multiple_choice'
  }

  // An image or equation that was in the question in Canvas: the text comes across, the picture does not.
  const media = new Map<string, string>()
  for (const t of [q.text, ...q.answers.map((a) => a.text)]) for (const m of t.matchAll(MEDIA_RE)) media.set(m[0], m[1].toLowerCase())
  for (const [mark, kind] of media) {
    report(
      'warning',
      kind === 'equation'
        ? `This question had an equation in Canvas (${mark}). The app uploads only the text: add the equation in Canvas with the equation editor after uploading.`
        : `This question had an image in Canvas (${mark}). The app uploads only the text: add the image to the question in Canvas after uploading.`,
      at,
      true,
    )
  }

  const correct = q.answers.filter((a) => a.correct).length

  switch (q.type) {
    case 'multiple_choice':
      if (q.answers.length === 0) {
        report('error', 'No answer choices were found. Add choices like "*a) …", or add "Type: E" above the question for an essay.', at)
      } else {
        if (q.answers.length < 2) report('error', 'Multiple choice needs at least two choices. Add another, like "b) …".', at)
        if (correct === 0 && !survey) report('error', 'No answer is marked correct. Put * directly before the letter of the correct answer, like *b).', at)
        if (correct > 1) report('error', `${correct} answers are marked correct. For more than one correct answer, add "Type: MA" above the question.`, at)
      }
      break

    case 'true_false':
      if (!isTrueFalsePair(q.answers)) report('error', 'True/false needs exactly two choices. Make them "a) True" and "b) False", with * before the correct one.', at)
      else if (correct !== 1 && !(survey && correct === 0)) report('error', 'Mark exactly one of True or False as correct with *.', at)
      break

    case 'multiple_answers':
      if (q.answers.length < 2) report('error', 'Multiple answer needs at least two choices. Add another, like "b) …".', at)
      if (correct === 0 && !survey) report('error', 'No answer is marked correct. Put * before the letter of each correct answer.', at)
      break

    case 'essay':
    case 'file_upload':
      if (q.answers.length > 0) report('warning', `${TYPE_LABELS[q.type]} questions have no answer choices, so the ${q.answers.length} listed will be left out. Delete them from the Doc, or change the question’s Type line if they should be choices.`, at)
      q.answers = []
      if (q.type === 'file_upload') q.fileUpload ??= { showCalculator: false, fileLimit: null, fileTypes: [] }
      break

    case 'fill_in_blank':
      if (q.blanks.length > 0) {
        checkBlanks(q, report)
        break
      }
      // Every listed variation is an accepted answer; the * is not needed here.
      q.answers = q.answers.map((a) => ({ ...a, correct: true }))
      if (q.answers.length === 0) report('error', 'Fill in the blank needs at least one accepted answer, like "a) photosynthesis".', at)
      break

    case 'matching': {
      for (const a of q.answers) {
        const eq = a.text.indexOf('=')
        if (eq === -1) {
          report('error', `"${shorten(a.text)}" has no "=". Write matching pairs as "a) Answer = Match".`, at)
          continue
        }
        const left = a.text.slice(0, eq).trim()
        const right = a.text.slice(eq + 1).trim()
        if (!right) report('error', `"${shorten(a.text)}" has nothing after the "=". Add the match after it, like "a) Answer = Match".`, at)
        else if (!left) q.distractors.push(right)
        else q.matches.push({ left, right })
      }
      q.answers = []
      if (q.matches.length === 0) report('error', 'Matching needs at least one pair, like "a) Answer = Match".', at)
      break
    }

    case 'ordering':
      q.answers = q.answers.map((a) => ({ ...a, correct: true }))
      if (q.answers.length < 2) report('error', 'Ordering needs at least two items. List them in the correct order, like "a) first", "b) second".', at)
      break

    case 'multiple_dropdowns':
      checkDropdowns(q, report)
      break

    case 'categorization':
      // The template's "Category 1: Description": the description is the category's name in Canvas.
      for (const c of q.categories) {
        if (/^category\s*\d+$/i.test(c.name) && c.description) {
          c.name = c.description
          c.description = ''
        }
      }
      checkCategories(q, report)
      break

    case 'numeric': {
      const all = buildNumeric(draft, report)
      q.numeric = all[0] ?? null
      q.numericMore = all.slice(1)
      break
    }

    case 'hot_spot':
      q.answers = []
      break

    case 'text_only':
      q.points = 0
      q.answers = []
      if (!q.text.trim()) report('error', 'Text only needs something after "Text to display:". Type the text students should see after it.', at)
      break
  }

  return q
}

function checkDropdowns(q: Question, report: Report): void {
  const at = q.line
  if (q.dropdowns.length === 0) {
    report('error', 'Multiple dropdowns needs at least one [Variable] line followed by its options.', at)
    return
  }
  const seen = new Set<string>()
  for (const d of q.dropdowns) {
    if (!/^[A-Za-z0-9_-]{1,40}$/.test(d.variable))
      report('error', `[${d.variable}] is not a name Canvas can use for a dropdown. Use only letters, numbers, - and _, like [color1].`, at)
    if (seen.has(d.variable.toLowerCase()))
      report('error', `[${d.variable}] is listed twice. Give each dropdown its own name, like [color1] and [color2].`, at)
    seen.add(d.variable.toLowerCase())
    if (d.options.length < 2) report('error', `[${d.variable}] needs at least two options. Add another option on its own line below it.`, at)
    // The template lists the correct answer first. A * anywhere overrides that.
    if (!d.options.some((o) => o.correct) && d.options.length > 0) d.options[0].correct = true
    if (d.options.filter((o) => o.correct).length > 1) report('error', `[${d.variable}] has more than one option marked correct. Leave only one: the correct option goes first, as in the template.`, at)
    if (!q.text.includes(`[${d.variable}]`))
      report('warning', `The question text does not contain [${d.variable}], so students will not see where that dropdown goes. Add [${d.variable}] to the question where the dropdown should appear.`, at)
  }
}

function checkBlanks(q: Question, report: Report): void {
  const at = q.line
  q.answers = []
  const seen = new Set<string>()
  for (const b of q.blanks) {
    if (!/^[A-Za-z0-9_-]{1,40}$/.test(b.name))
      report('error', `[${b.name}] is not a name Canvas can use for a blank. Use only letters, numbers, - and _, like [blank1].`, at)
    if (seen.has(b.name.toLowerCase()))
      report('error', `[${b.name}] is listed twice. Give each blank its own name, like [blank1] and [blank2].`, at)
    seen.add(b.name.toLowerCase())
    if (q.text.split(`[${b.name}]`).length > 2)
      report('error', `[${b.name}] appears more than once in the question. Each blank needs its own name, like [blank1] and [blank2].`, at)
    if (b.answers.length === 0) {
      report('error', `[${b.name}] has no answers under it. List the accepted answers below it, like "a) photosynthesis".`, at)
      continue
    }
    // No * at all: every answer is an accepted typed answer. A *: a dropdown, the starred choice correct.
    if (!b.answers.some((a) => a.correct)) b.answers = b.answers.map((a) => ({ ...a, correct: true }))
    else if (b.answers.filter((a) => a.correct).length > 1)
      report('error', `[${b.name}] has more than one choice marked correct. For a dropdown, put * before only the correct choice; for typed answers, use no * at all.`, at)
    if (!q.text.includes(`[${b.name}]`))
      report('error', `The question does not contain [${b.name}], so Canvas would not know where that blank goes. Put [${b.name}] in the question where the blank should be.`, at)
  }
}

function checkCategories(q: Question, report: Report): void {
  const at = q.line
  if (q.categories.length === 0) {
    report('error', 'Categorization needs at least one "Category name: description" line followed by its answers.', at)
    return
  }
  for (const c of q.categories) {
    if (c.items.length === 0) report('error', `Category "${c.name}" has no answers under it. List its answers on the lines below it, one per line.`, at)
  }
}

function buildNumeric(draft: Draft, report: Report): NumericAnswer[] {
  const at = draft.q.line
  // Every filled-in requirement is an accepted answer: Canvas accepts several, and Canvas Extractor
  // Tools writes one for each a question has. The template's blank requirements are ignored.
  const filled = draft.numericBlocks.filter((b) => hasNumericValues(b.fields))
  const out: NumericAnswer[] = []
  for (const block of filled) {
    const kind = block.kind
    const f = block.fields
    const num = (key: string) => parseNumber(f[key] ?? '')
    let answer: NumericAnswer | null = null
    if (/exact/.test(kind)) {
      const value = num('answer')
      if (value !== null) answer = { kind: 'exact', value }
    } else if (/margin/.test(kind)) {
      const value = num('answer')
      const margin = num('+/-')
      if (value !== null && margin !== null) answer = { kind: 'margin', value, margin, marginType: /percent|%/i.test(f['type'] ?? '') ? 'percent' : 'absolute' }
    } else if (/range/.test(kind)) {
      const start = num('range start')
      const end = num('range end')
      if (start !== null && end !== null) {
        if (start > end) report('error', 'Range start is larger than range end. Swap the two numbers.', block.line)
        answer = { kind: 'range', start, end }
      }
    } else if (/precis/.test(kind)) {
      const value = num('answer')
      const precision = num('precision')
      if (value !== null && precision !== null) answer = { kind: 'precision', value, precision, precisionType: /signif/i.test(f['type'] ?? '') ? 'significant' : 'decimals' }
    }
    if (answer) out.push(answer)
    else report('error', `The "Requirement: ${kind}" answer is not complete. Fill in every line under it, or delete the requirement.`, block.line)
  }
  // Several filled-in requirements of different kinds is how a template value left in place (an
  // "Answer = 0" under Exact) shows up: Canvas would accept it too.
  if (new Set(out.map((a) => a.kind)).size > 1) {
    const say = (a: NumericAnswer) =>
      a.kind === 'exact' ? `exactly ${a.value}` : a.kind === 'margin' ? `${a.value} ± ${a.margin}${a.marginType === 'percent' ? '%' : ''}` : a.kind === 'range' ? `${a.start} to ${a.end}` : `${a.value} (precision ${a.precision})`
    report('warning', `This question accepts ${out.length} answers: ${out.map(say).join('; ')}. If one is a value left over from the template, delete it.`, at)
  }
  if (out.length === 0 && filled.length === 0)
    report('error', 'Numeric needs one filled-in requirement: an exact answer, a margin of error, a range, or a precise response.', at)
  return out
}

// ─── Quiz engine compatibility ─────────────────────────────────────────────────

/** Types each engine can hold. Matches what Canvas offers when building a question by hand. */
const SUPPORTED: Record<QuizEngine, Set<QuestionType>> = {
  classic: new Set<QuestionType>([
    'multiple_choice',
    'true_false',
    'multiple_answers',
    'essay',
    'fill_in_blank',
    'matching',
    'file_upload',
    'multiple_dropdowns',
    'numeric',
    'text_only',
  ]),
  new: new Set<QuestionType>([
    'multiple_choice',
    'true_false',
    'multiple_answers',
    'essay',
    'fill_in_blank',
    'matching',
    'file_upload',
    'categorization',
    'numeric',
    'ordering',
    'text_only',
    'hot_spot',
  ]),
}

/** Some blanks are dropdowns (a * on a choice) and some take typed answers. */
export function isMixedBlanks(q: Question): boolean {
  const dropdown = q.blanks.map(isDropdownBlank)
  return dropdown.some(Boolean) && dropdown.some((d) => !d)
}

/** A blank whose answers are dropdown choices, one starred correct, rather than accepted typed answers. */
export function isDropdownBlank(b: { answers: Array<{ correct: boolean }> }): boolean {
  return b.answers.length > 1 && !b.answers.every((a) => a.correct)
}

const ENGINE_NAMES: Record<QuizEngine, string> = { classic: 'Classic Quizzes', new: 'New Quizzes' }

/** Problems that depend on which engine the quiz is going to. */
export function engineIssues(questions: Question[], engine: QuizEngine, survey?: ParseResult['survey']): Issue[] {
  const out: Issue[] = []
  if (survey && engine === 'new') {
    out.push({
      severity: 'error',
      message: 'The app can create surveys only as Classic Quizzes. Choose Classic Quizzes for this survey, or create it in New Quizzes by hand.',
      line: 0,
      question: null,
    })
  }
  questions.forEach((q, index) => {
    if (!SUPPORTED[engine].has(q.type)) {
      const other: QuizEngine = engine === 'classic' ? 'new' : 'classic'
      out.push({
        severity: 'error',
        message: `${ENGINE_NAMES[engine]} has no ${TYPE_LABELS[q.type].toLowerCase()} questions. Choose ${ENGINE_NAMES[other]}, or change this question's type.`,
        line: q.line,
        question: index,
      })
    } else if (!canBuild(q, engine)) {
      out.push({
        severity: 'warning',
        message:
          q.type === 'hot_spot'
            ? 'Hot spot questions are built by hand: the app leaves this one out. Add it in Canvas after uploading, and draw the correct area on the image there.'
            : `The app cannot build ${TYPE_LABELS[q.type].toLowerCase()} questions in ${ENGINE_NAMES[engine]} yet. This question will be left out; add it by hand in Canvas.`,
        line: q.line,
        question: index,
        canvasTodo: true,
      })
    } else if (engine === 'classic' && q.type === 'fill_in_blank' && isMixedBlanks(q)) {
      out.push({
        severity: 'error',
        message: 'Classic Quizzes cannot mix typed answers and dropdown choices in one question. Choose New Quizzes, or make every blank the same kind: all with * (dropdowns) or none with * (typed answers).',
        line: q.line,
        question: index,
      })
    } else if (engine === 'new' && q.type === 'fill_in_blank' && [q.text, ...q.answers.map((a) => a.text), ...q.blanks.flatMap((b) => b.answers.map((a) => a.text))].some((t) => t.includes('`'))) {
      out.push({
        severity: 'error',
        message: 'New Quizzes uses the ` character to mark blanks, so it cannot appear in a fill in the blank question or its answers. Remove it, or choose Classic Quizzes.',
        line: q.line,
        question: index,
      })
    } else if (engine === 'new' && (q.type === 'true_false' || q.type === 'fill_in_blank') && [...q.answers, ...q.blanks.flatMap((b) => b.answers)].some((a) => a.feedback)) {
      out.push({
        severity: 'warning',
        message: 'New Quizzes has no place for feedback on each answer of this question type, so that feedback is not uploaded. Add it in Canvas after uploading, or use the question’s general feedback.',
        line: q.line,
        question: index,
        canvasTodo: true,
      })
    } else if (engine === 'classic' && q.type === 'file_upload' && q.fileUpload) {
      const f = q.fileUpload
      if (f.showCalculator || f.fileLimit !== null || f.fileTypes.length > 0)
        out.push({
          severity: 'warning',
          message: 'Classic Quizzes file upload questions have no calculator, file limit or file type settings, so those lines will be ignored. The question is still created; nothing needs to change.',
          line: q.line,
          question: index,
        })
    }
  })
  return out
}
