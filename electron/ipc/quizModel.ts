/**
 * The shape of a quiz once it has been read out of a document.
 *
 * Pure types, shared by the main process (which parses and creates quizzes) and the window
 * (which previews them). Nothing here depends on Electron, Canvas or Google.
 */

/** Which Canvas quiz engine a quiz is being built for. */
export type QuizEngine = 'classic' | 'new'

export type QuestionType =
  | 'multiple_choice'
  | 'true_false'
  | 'multiple_answers'
  | 'essay'
  | 'fill_in_blank'
  | 'matching'
  | 'file_upload'
  | 'multiple_dropdowns'
  | 'categorization'
  | 'numeric'
  | 'ordering'
  | 'text_only'
  /** A New Quizzes hot spot, from Canvas Extractor Tools: read so it is not lost, but built by hand. */
  | 'hot_spot'

export interface Answer {
  text: string
  correct: boolean
  /** "Feedback for answer a:": shown to a student who picks this answer. */
  feedback?: string
}

/** Feedback on a whole question, from the template's Feedback lines. */
export interface QuestionFeedback {
  general?: string
  correct?: string
  incorrect?: string
}

/**
 * One blank of a fill in the blank question with several blanks, written [blank1] in the question
 * and as a [blank1] line with its answers under it. Answers with * are dropdown choices (the starred
 * one correct); without any *, each answer is an accepted typed answer.
 */
export interface Blank {
  name: string
  answers: Answer[]
}

export interface MatchPair {
  left: string
  right: string
}

export interface Dropdown {
  /** The name written in the question as [Variable1]. */
  variable: string
  options: Answer[]
}

export interface Category {
  name: string
  description: string
  items: string[]
}

export type NumericAnswer =
  | { kind: 'exact'; value: number }
  | { kind: 'margin'; value: number; margin: number; marginType: 'absolute' | 'percent' }
  | { kind: 'range'; start: number; end: number }
  | { kind: 'precision'; value: number; precision: number; precisionType: 'decimals' | 'significant' }

export interface FileUploadOptions {
  showCalculator: boolean
  /** Null when the number of files is not limited. */
  fileLimit: number | null
  /** File extensions without the dot, e.g. ["pdf", "docx"]. Empty when any type is allowed. */
  fileTypes: string[]
}

export interface Question {
  type: QuestionType
  /** The number the document gave the question, if it gave one. */
  number: number | null
  /** Null when the document left the points out or as the "#" placeholder. */
  points: number | null
  text: string
  /** Choices for multiple choice, true/false and multiple answer; accepted answers for fill in the blank; items in order for ordering. */
  answers: Answer[]
  matches: MatchPair[]
  /** Wrong matches offered alongside the real ones (matching) or items in no category (categorization). */
  distractors: string[]
  dropdowns: Dropdown[]
  categories: Category[]
  numeric: NumericAnswer | null
  /** Numeric: further accepted answers after the first (Canvas accepts several). */
  numericMore: NumericAnswer[]
  fileUpload: FileUploadOptions | null
  /** Fill in the blank with several blanks: one entry per [name]. Empty for a single blank. */
  blanks: Blank[]
  feedback: QuestionFeedback
  /** The template marks this type "(manual build)": the old generator could not build it. */
  markedManualBuild: boolean
  /** Index of the line the question starts on, so the preview can point at it. */
  line: number
}

export type IssueSeverity = 'error' | 'warning'

export interface Issue {
  severity: IssueSeverity
  message: string
  /** Index of the line the problem is on. */
  line: number
  /** Index into `questions`, when the problem belongs to one question. */
  question: number | null
  /** Something a person has to do in Canvas after uploading (an image, a question bank), listed in step 3. */
  canvasTodo?: boolean
}

export interface ParseResult {
  questions: Question[]
  issues: Issue[]
  /** A "Quiz type: Survey" line: no answer has to be marked correct, and it is created as a survey. */
  survey?: 'survey' | 'graded_survey'
}

/**
 * A line that starts a question in another style: "Question 3", "Question 3:", "Q3.",
 * "Question 3  2 pts". Often typed as a heading — Canvas prints each question that way — so a
 * heading that matches this is a question, never a section or quiz title.
 */
export const QUESTION_HEADER_RE = /^(?:question|q)\s*#?\s*\d{1,4}\b/i

/** One line of a document, as the parser sees it. */
export interface DocLine {
  text: string
  /** The line is bold, apart from at most a choice letter like "b)". */
  bold: boolean
  /** The same, for a highlight (background colour). Optional: plain text has none. */
  highlighted?: boolean
  /** The same, for an underline. Optional: plain text has none. */
  underlined?: boolean
  /** The line was a bulleted (not numbered) list item in the document. */
  bullet: boolean
  /** The paragraph is a heading (Title, Heading 1–6): a section title, never quiz content. */
  heading: boolean
  /** 1–6 for Heading 1–6, 0 for Title and Subtitle. Absent for ordinary text. */
  headingLevel?: number
}

// ─── Creating a quiz in Canvas ─────────────────────────────────────────────────

/** Where one course has got to while a quiz is being created. */
export type CourseRunStatus =
  | { state: 'waiting' }
  | { state: 'working'; added: number; total: number }
  | { state: 'done'; added: number; quizUrl: string }
  /** `quizUrl` is set when the quiz itself was created before the failure, so the developer can find it. */
  | { state: 'failed'; message: string; added: number; quizUrl?: string }
  | { state: 'skipped' }

export interface ProgressEvent {
  /** Which quiz, when several are created in one run. */
  quizKey?: string
  courseId: string
  status: CourseRunStatus
}
