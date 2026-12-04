/**
 * The updated Template Quiz and Canvas Extractor Tools' quiz documents, which follow it line for
 * line: tagged blocks, feedback, several blanks, distractors, several numeric answers, notes for a
 * person, and surveys. Each sample is written as the extractor's own tests say it writes them.
 */
import { describe, expect, it } from 'vitest'
import type { DocLine } from './quizModel'
import { reformatDocument } from './docReformat'
import { engineIssues, parseQuiz } from './quizFormat'
import { reformatQuiz } from './reformat'
import { canBuild, classicQuestionBody, classicQuizBody, newQuizItemBody } from './quizPayloads'

const t = (text: string): DocLine => ({ text, bold: false, bullet: false, heading: false })
const h = (level: number, text: string): DocLine => ({ text, bold: false, bullet: false, heading: true, headingLevel: level })
let n = 0
const newId = () => `id${++n}`

const quizA = [
  t('Points: 1'), t('1) Which bird?'), t('*a) Robin'), t('Feedback for answer a: Yes, a robin.'), t('b) Bat'),
  t('General feedback: Birds have feathers.'), t('Correct answer feedback: Well done'), t('Incorrect answer feedback: See 1.02 Reading'),
  t('Points: 1'), t('Type: F (manual build)'), t('2) This is a fill in the blank question.'), t('a) Example'), t('b) example'),
  t('Points: 1'), t('Type: F (manual build)'), t('3) Roses are [color1], violets are [color2]'), t('[color1]'), t('a) red'), t('[color2]'), t('a) blue'), t('b) Blue'),
  t('Points: 1'), t('Type: MT'), t('4) Match them.'), t('a) Possible Answer 1 = Match 1'), t('b) Possible Answer 2 = Match 2'), t('Additional Distractors (optional)'), t('Distractor A'), t('Distractor B'),
  t('Type: Numeric (manual build)'), t('Points: 1'), t('5) How many?'), t('Requirement: Margin of error'), t('Answer = 5'), t('+/- = 0.5'), t('Type = Absolute'), t('Requirement: Within a range'), t('Range start = 1'), t('Range end = 3'),
  t('Points: 1'), t('6) What is shown? [image: cell diagram]'), t('*a) Nucleus'), t('b) Wall'), t('c) No answer text provided.'),
  t('Canvas says students get 8 questions in this quiz but returned only 6. The other 2 probably come from a question bank, which Canvas does not hand over to this tool. Copy them from the bank in Canvas (Quizzes, then Manage Question Banks).'),
]
const quizB = [
  t('Points: 2'), t('[ordering] 1) Put in order'), t('1. First'), t('2. Second'), t('[ordering]'),
  t('Type: Categorize (manual build)'), t('Points: 2'), t('2) Sort the animals'), t('Category 1: Birds'), t('Robin'), t('Category 2: Fish'), t('Trout'), t('Additional Distractors'), t('Rock'),
  t('[stimulus] Passage'), t('Once upon a time.'), t('[stimulus]'),
  t('Points: 2'), t('Type: E'), t('3) About the passage'),
  t('Points: 2'), t('[hot spot] 4) Click the heart'), t('[hot spot area] The correct area is drawn on the image in Canvas; check it there.'),
  t('Points: 2'), t('Type: F (manual build)'), t('5) The sky is [blank1] and grass is [blank2].'), t('[blank1]'), t('a) blue'), t('[blank2]'), t('*a) green'), t('b) red'),
  t('Points: 2'), t('Type: F (manual build)'), t('6) The sky is ______.'), t('a) blue'), t('b) Blue'),
  t('4 questions in the Quiz B New Quiz were stored in item banks, so they could not be extracted.'),
]
const doc = [
  h(1, 'BIOL 101 Quiz Questions'), t('https://boisestatecanvas.instructure.com/courses/123'), t('Extracted December 4, 2026 at 9:00 AM MST'),
  h(2, 'Quiz A'), h(3, 'Module 1: Cells'), ...quizA,
  h(2, 'Quiz B'), ...quizB,
]

describe('a quiz document in the updated template layout', () => {
  const fix = reformatDocument(doc, undefined)
  const [a, b] = fix.quizzes.map((q) => parseQuiz(q.source))

  it('finds both quizzes under their own titles', () => {
    expect(fix.quizzes.map((q) => q.title)).toEqual(['Quiz A', 'Quiz B'])
  })

  it('reads feedback, several blanks, distractors and several numeric answers without a problem', () => {
    expect(a.issues.filter((i) => i.severity === 'error')).toEqual([])
    const [mc, fib1, fib2, mt, num, img] = a.questions
    expect(mc.answers[0]).toMatchObject({ text: 'Robin', correct: true, feedback: 'Yes, a robin.' })
    expect(mc.feedback).toEqual({ general: 'Birds have feathers.', correct: 'Well done', incorrect: 'See 1.02 Reading' })
    expect(fib1.answers.map((x) => x.text)).toEqual(['Example', 'example'])
    expect(fib2.blanks).toEqual([
      { name: 'color1', answers: [{ text: 'red', correct: true }] },
      { name: 'color2', answers: [{ text: 'blue', correct: true }, { text: 'Blue', correct: true }] },
    ])
    expect(mt.distractors).toEqual(['Distractor A', 'Distractor B'])
    expect([num.numeric, ...num.numericMore].map((x) => x?.kind)).toEqual(['margin', 'range'])
    expect(img.answers.map((x) => x.text)).toEqual(['Nucleus', 'Wall']) // Canvas's empty slot left out
  })

  it('lists images and the extractor’s notes as things to do in Canvas', () => {
    const todos = a.issues.filter((i) => i.canvasTodo).map((i) => i.message)
    expect(todos.some((m) => /image in Canvas \(\[image: cell diagram\]\)/.test(m))).toBe(true)
    expect(todos.some((m) => /^Canvas says students get 8 questions/.test(m))).toBe(true)
  })

  it('reads ordering, categories, a stimulus, a hot spot and blanks without spilling into each other', () => {
    expect(b.issues.filter((i) => i.severity === 'error')).toEqual([])
    const [ord, cat, stim, essay, hot, fib, single] = b.questions
    expect(ord).toMatchObject({ type: 'ordering', text: 'Put in order', points: 2 })
    expect(ord.answers.map((x) => x.text)).toEqual(['First', 'Second'])
    expect(cat.categories.map((c) => c.name)).toEqual(['Birds', 'Fish'])
    expect(cat.distractors).toEqual(['Rock'])
    expect(stim).toMatchObject({ type: 'text_only', text: 'Passage\nOnce upon a time.' })
    expect(essay).toMatchObject({ type: 'essay', text: 'About the passage', points: 2 })
    expect(hot).toMatchObject({ type: 'hot_spot', text: 'Click the heart', points: 2 })
    expect(fib.blanks.map((x) => x.answers.filter((y) => y.correct).map((y) => y.text))).toEqual([['blue'], ['green']])
    expect(single.answers.map((x) => x.text)).toEqual(['blue', 'Blue'])
    expect(b.issues.some((i) => i.canvasTodo && /stored in item banks/.test(i.message))).toBe(true)
  })

  it('builds everything in New Quizzes except the hot spot and the passage, which are listed for a person', () => {
    const issues = engineIssues(b.questions, 'new')
    expect(issues.filter((i) => i.severity === 'error')).toEqual([])
    expect(b.questions.filter((q) => !canBuild(q, 'new')).map((q) => q.type)).toEqual(['text_only', 'hot_spot'])
    expect(issues.some((i) => i.canvasTodo && /Hot spot questions are built by hand/.test(i.message))).toBe(true)
  })

  it('leaves the template’s blocks as they are when tidied', () => {
    const lines = reformatQuiz(quizB).lines.map((l) => l.text)
    for (const kept of ['[ordering] 1) Put in order', '1. First', '[ordering]', '[stimulus] Passage', '[hot spot] 4) Click the heart', '[blank2]', '*a) green'])
      expect(lines).toContain(kept)
    const again = parseQuiz(lines)
    expect(again.questions.map((q) => q.type)).toEqual(b.questions.map((q) => q.type))
    const tidiedA = reformatQuiz(quizA).lines.map((l) => l.text)
    expect(tidiedA.indexOf('Feedback for answer a: Yes, a robin.')).toBe(tidiedA.indexOf('*a) Robin') + 1)
  })
})

describe('what goes to Canvas', () => {
  const a = parseQuiz(quizA).questions
  const b = parseQuiz(quizB).questions

  it('sends feedback to Classic Quizzes', () => {
    const q = classicQuestionBody(a[0], 0).question as any
    expect(q.neutral_comments_html).toBe('<p>Birds have feathers.</p>')
    expect(q.answers[0]).toMatchObject({ answer_text: 'Robin', answer_comments: 'Yes, a robin.' })
  })

  it('makes several typed blanks a Classic Fill In Multiple Blanks question', () => {
    const q = classicQuestionBody(a[2], 2).question as any
    expect(q.question_type).toBe('fill_in_multiple_blanks_question')
    expect(q.answers.map((x: any) => [x.blank_id, x.answer_text])).toEqual([['color1', 'red'], ['color2', 'blue'], ['color2', 'Blue']])
  })

  it('sends several numeric answers', () => {
    expect((classicQuestionBody(a[4], 4).question as any).answers).toHaveLength(2)
  })

  it('builds New Quizzes fill in the blank with typed and dropdown blanks', () => {
    n = 0
    const entry = (newQuizItemBody(b[5], 5, newId).item.entry as any)
    expect(entry.interaction_type_slug).toBe('rich-fill-blank')
    expect(entry.item_body).toBe('<p>The sky is <span id="blank_id1"></span> and grass is <span id="blank_id2"></span>.</p>')
    expect(entry.scoring_data.working_item_body).toBe('<p>The sky is `blue` and grass is `green`.</p>')
    expect(entry.interaction_data.blanks.map((x: any) => x.answer_type)).toEqual(['openEntry', 'dropdown'])
    expect(entry.scoring_data.value[1]).toMatchObject({ scoring_algorithm: 'Equivalence', scoring_data: { value: 'id3' } })
    const single = (newQuizItemBody(b[6], 6, newId).item.entry as any)
    expect(single.item_body).toMatch(/^<p>The sky is <span id="blank_id\d+"><\/span>\.<\/p>$/)
    expect(single.scoring_data.value[0]).toMatchObject({ scoring_algorithm: 'TextInChoices', scoring_data: { value: ['blue', 'Blue'] } })
  })

  it('sends answer and question feedback to New Quizzes', () => {
    const entry = (newQuizItemBody(a[0], 0, newId).item.entry as any)
    expect(Object.values(entry.answer_feedback)).toEqual(['<p>Yes, a robin.</p>'])
    expect(entry.feedback).toEqual({ neutral: '<p>Birds have feathers.</p>', correct: '<p>Well done</p>', incorrect: '<p>See 1.02 Reading</p>' })
  })
})

describe('surveys', () => {
  const survey = parseQuiz(['Quiz type: Survey', 'Points: 0', '1) How was the week?', 'a) Good', 'b) Hard', 'Type: MA', '2) What helped?', 'a) Videos', 'b) Readings'])

  it('needs no correct answers', () => {
    expect(survey.survey).toBe('survey')
    expect(survey.issues.filter((i) => i.severity === 'error')).toEqual([])
  })

  it('is created as a Classic Quizzes survey, and New Quizzes is ruled out', () => {
    expect((classicQuizBody({ title: 'Week 1', description: '', survey: 'survey' }).quiz as any).quiz_type).toBe('survey')
    expect(parseQuiz(['Quiz type: Graded survey', '1) Q', 'a) x', 'b) y']).survey).toBe('graded_survey')
    expect(engineIssues(survey.questions, 'new', survey.survey).some((i) => i.severity === 'error')).toBe(true)
    expect(engineIssues(survey.questions, 'classic', survey.survey).filter((i) => i.severity === 'error')).toEqual([])
  })

  it('still needs correct answers in an ordinary quiz', () => {
    expect(parseQuiz(['Points: 1', '1) Q', 'a) x', 'b) y']).issues.some((i) => /No answer is marked correct/.test(i.message))).toBe(true)
  })
})
