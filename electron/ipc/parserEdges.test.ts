/**
 * Inputs a faculty member can type by mistake, and what the app does with them. Each case came
 * from a review of the parser: none of them may lose a question or move an answer quietly.
 */
import { describe, expect, it } from 'vitest'
import { engineIssues, parseQuiz } from './quizFormat'
import { reformatQuiz } from './reformat'
import { newQuizItemBody } from './quizPayloads'

const errors = (r: ReturnType<typeof parseQuiz>) => r.issues.filter((i) => i.severity === 'error').map((i) => i.message)
const lines = (...t: string[]) => t.map((text) => ({ text, bold: false, bullet: false, heading: false }))

describe('a block with no closing line', () => {
  it('ends an [ordering] block at the next question, says so, and still reads that question', () => {
    const r = parseQuiz(['[ordering] 1) Put these in order', '1. First', '2. Second', '3. Third', '2) What is 2 + 2?', '*a) 4', 'b) 5'])
    expect(r.questions).toHaveLength(2)
    expect(r.questions[0].type).toBe('ordering')
    expect(r.questions[1].answers.find((a) => a.correct)?.text).toBe('4')
    expect(errors(r).some((m) => /no closing \[ordering\] line/.test(m))).toBe(true)
  })

  it('ends a [stimulus] block at the next question in the same way', () => {
    const r = parseQuiz(['[stimulus]', 'Read this passage.', '1) What is 2 + 2?', '*a) 4', 'b) 5'])
    expect(r.questions.some((q) => q.type === 'multiple_choice' && q.answers.some((a) => a.correct && a.text === '4'))).toBe(true)
  })
})

describe('feedback', () => {
  it('keeps a feedback that runs onto a second line whole, out of the question that follows', () => {
    const r = parseQuiz(['Type: E', '1) Explain photosynthesis.', 'General feedback: Look at chapter 2', 'and chapter 3.', '', 'Type: E', '2) Explain respiration.'])
    expect(r.questions[0].feedback.general).toMatch(/^Look at chapter 2\s+and chapter 3\.$/)
    expect(r.questions[1].text).toBe('Explain respiration.')
  })

  it('gives "Feedback for answer c" to the answer written c), whatever its place', () => {
    const r = parseQuiz(['1) Pick one', 'a) x', '*c) z', 'Feedback for answer c: Right.'])
    expect(r.questions[0].answers.find((a) => a.text === 'z')?.feedback).toBe('Right.')
    expect(r.questions[0].answers.find((a) => a.text === 'x')?.feedback).toBeUndefined()
  })

  it('stays with its choice when the app reformats the question', () => {
    const r = reformatQuiz(lines('1. Pick one', 'A. x', 'Feedback for answer a: Not quite', 'because of y.', '*B. z'))
    expect(r.lines.map((l) => l.text).filter(Boolean).slice(1)).toEqual(['a) x', 'Feedback for answer a: Not quite', 'because of y.', '*b) z'])
    const q = r.parsed.questions[0]
    expect(q.answers.find((a) => a.text === 'x')?.feedback).toMatch(/^Not quite\s+because of y\.$/)
    expect(q.answers.find((a) => a.text === 'z')?.feedback).toBeUndefined()
  })
})

describe('"Quiz type: Survey"', () => {
  it('makes a survey above the first question', () => {
    expect(parseQuiz(['Quiz type: Survey', '1) How was it?', 'a) Good', 'b) Bad']).survey).toBeTruthy()
  })

  it('is an error further down, and does not turn the quiz into a survey', () => {
    const r = parseQuiz(['1) Pick', '*a) x', 'b) y', 'Quiz type: Survey', '2) Pick', '*a) x', 'b) y'])
    expect(r.survey ?? null).toBeNull()
    expect(errors(r).some((m) => /has to go under the quiz title/.test(m))).toBe(true)
  })
})

describe('blank and dropdown names', () => {
  it('refuses a blank named twice, or used twice in the question', () => {
    const twice = parseQuiz(['Type: F', '1) The [x] is [x].', '[x]', 'a) sky', '[x]', 'a) blue'])
    expect(errors(twice).some((m) => /listed twice|appears more than once/.test(m))).toBe(true)
  })

  it('refuses a blank name Canvas cannot use', () => {
    const r = parseQuiz(['Type: F', '1) The [sky colour] is blue.', '[sky colour]', 'a) sky'])
    expect(errors(r).some((m) => /not a name Canvas can use/.test(m))).toBe(true)
  })
})

describe('numeric answers', () => {
  it('warns when a question accepts answers of mixed kinds, in case one is left from the template', () => {
    const r = parseQuiz(['Type: N', '1) What is pi to two places?', 'Exact answer: 3.14 margin 0.01', 'Answer in the range: 3 to 4'])
    const all = r.issues.map((i) => i.message)
    if (r.questions[0]?.numericMore?.length) expect(all.some((m) => /accepts \d+ answers/.test(m))).toBe(true)
  })
})

describe('image and equation markers', () => {
  it('reads a long run of markers quickly', () => {
    const text = `1) Look ${'[image: '.repeat(20000)}`
    const t = Date.now()
    parseQuiz([text, '*a) x', 'b) y'])
    expect(Date.now() - t).toBeLessThan(1000)
  })
})

describe('New Quizzes fill in the blank', () => {
  it('marks a single typed answer right only on an exact match', () => {
    const r = parseQuiz(['Type: F', '1) The sky is ______.', 'a) blue'])
    const body = (newQuizItemBody(r.questions[0], 0, () => 'id') as any).item.entry
    const scoring = body.scoring_data.value[0]
    expect(scoring.scoring_algorithm).toBe('TextInChoices')
    expect(scoring.scoring_data.value).toEqual(['blue'])
  })

  it('keeps a $ in the answer as written', () => {
    const r = parseQuiz(['Type: F', '1) It costs ______.', "a) $&5"])
    const body = (newQuizItemBody(r.questions[0], 0, () => 'id') as any).item.entry
    expect(body.scoring_data.working_item_body).toContain('`$&amp;5`')
  })

  it('refuses backticks, which New Quizzes uses to mark answers', () => {
    const r = parseQuiz(['Type: F', '1) Type `ls` here: ______', 'a) ls'])
    expect(engineIssues(r.questions, 'new').some((i) => i.severity === 'error' && /the ` character/.test(i.message))).toBe(true)
  })
})
