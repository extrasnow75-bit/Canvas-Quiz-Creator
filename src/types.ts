/**
 * Types for the window, and the typed `window.api` bridge (mirrors electron/preload.ts).
 *
 * The quiz model itself is shared with the main process: it is pure types, imported from there.
 */
import type { CourseRunStatus, DocLine, ParseResult, ProgressEvent, Question, QuizEngine } from '../electron/ipc/quizModel'
import type { TabInfo } from '../electron/ipc/docLines'

export type { CourseRunStatus, DocLine, ParseResult, Question, QuizEngine, TabInfo, ProgressEvent }

export interface CourseChoice {
  id: string
  name: string
  code: string
  role: 'teacher' | 'ta' | 'designer'
  /** The role's name in Canvas, for the badge (a custom role such as "Course Administrator" is not "Teacher"). */
  roleLabel: string
  term: string
  termStart: string | null
  ended: boolean
  blueprint: boolean
}

export interface GoogleStatus {
  signedIn: boolean
  email?: string
  name?: string
  picture?: string
}

export type GoogleCheck = 'valid' | 'expired' | 'unknown' | 'none'
export type GoogleCheckState = GoogleCheck | 'checking'

export type ManualCheckResult =
  | { state: 'update-available'; current: string; latest: string }
  | { state: 'up-to-date'; current: string }
  | { state: 'check-failed'; current: string }

export interface DriveFile {
  id: string
  name: string
  mimeType: string
  modifiedTime?: string
  iconLink?: string
  isFolder: boolean
}

export interface DocQuiz {
  index: number
  /** The heading above the quiz, or null for a Doc that is one quiz with no heading. */
  title: string | null
  lines: DocLine[]
  result: ParseResult
  /** A trial run of the automatic fixes, nothing written: what step 3 can promise. */
  fixPreview: FixPreview
}

export type ReadDocResult =
  | {
      ok: true
      title: string
      tabs: TabInfo[]
      tabId: string | null
      /** The app's own tab it opened instead of the first one, because it is the newest fixed version. */
      openedNewest: string | null
      /** The heading level quizzes were split at, or null for a one-quiz Doc. */
      level: number | null
      /** Heading levels with questions under them, to offer as a choice. */
      levels: number[]
      quizzes: DocQuiz[]
      /** When someone last edited the Doc by hand after the app wrote to it, if they have. */
      manualEditAt: string | null
    }
  | { ok: false; message: string }

export interface FixPreview {
  /** Formatting problems now (errors that block Create). */
  problems: number
  /** How many of those the automatic fixes would clear. */
  autoFixable: number
  /** How many would be left for a person (or, last of all, Gemini). */
  needsPerson: number
  /** What the automatic fixes would change. */
  wouldChange: string[]
  needsPersonMessages: string[]
  /** The automatic fixes would change at least one line. */
  anyChange: boolean
  /** Questions the app would find after the automatic fixes: can be more than it reads now. */
  questionsAfterFix: number
  /** Questions with no points, even after the automatic fixes: what "Points for questions with none" fills. */
  missingPoints: number
}

export interface ReformatChange {
  kind: 'answer' | 'grading' | 'format'
  question: number | null
  message: string
}

interface ReformatSummary {
  changes: ReformatChange[]
  /** What the reformatter could not fix, already phrased for a person. */
  problems: string[]
  questionCount: number
  quizCount: number
  /** Whether Gemini was asked, and what came of it. Null when it was not needed or no key is saved. */
  ai: { used: boolean; note: string } | null
}

export type ProposeRevisionResult =
  | { ok: true; proposalId: string; changes: ReformatChange[]; notes: string; problems: string[] }
  | { ok: false; message: string }

export type ReformatResult =
  | (ReformatSummary & { ok: true; nothingChanged: true })
  | (ReformatSummary & {
      ok: true
      nothingChanged: false
      target: { fileId: string; name: string; tabId: string | null; tabTitle: string; inNewDoc: boolean; why?: string; url: string; sourceTabId: string | null }
      stamp: string
    })
  /** The app’s tab may have been edited since it wrote it: replacing it needs the person’s go-ahead. */
  | { ok: false; needsConfirm: true; message: string }
  | { ok: false; needsConfirm?: undefined; message: string }

export type CreateQuizResult = { ok: true; results: ProgressEvent[] } | { ok: false; changed?: true; message: string }

export interface CurrentRun {
  jobId: string
  quizzes: Array<{ key: string; title: string; engine: QuizEngine; count: number }>
  courses: CourseChoice[]
  statuses: Record<string, CourseRunStatus>
  done: boolean
  error: string | null
}

declare global {
  interface Window {
    api: {
      app: {
        platform: string
        version(): Promise<string>
        checkUpdate(): Promise<{ version: string } | null>
        checkUpdateNow(): Promise<ManualCheckResult>
        openReleases(): Promise<void>
        getZoom(): Promise<{ level: number; min: number; max: number }>
        stepZoom(delta: number): Promise<number>
        resetZoom(): Promise<number>
        onZoomChanged(callback: (level: number) => void): () => void
        copyText(text: string): Promise<boolean>
        getLastEngine(): Promise<QuizEngine | null>
        setLastEngine(engine: QuizEngine): Promise<void>
      }
      credentials: {
        setCanvasToken(token: string | null): Promise<void>
        canvasTokenStatus(): Promise<{ hasValue: boolean; hint: string }>
        setGeminiKey(key: string | null): Promise<{ ok: true } | { ok: false; message: string }>
        geminiKeyStatus(): Promise<{ hasValue: boolean; hint: string }>
      }
      canvas: {
        getSite(): Promise<string | null>
        listCourses(args: { site: string }): Promise<
          { ok: true; site: string; courses: CourseChoice[] } | { ok: false; message: string }
        >
        verifyToken(): Promise<{ ok: boolean; name?: string; message?: string }>
        /** The courses a Blueprint course syncs to, or null when Canvas will not say. */
        linkedCourses(blueprintId: string): Promise<string[] | null>
        /** Which of these quiz titles each course already has in Canvas, Classic or New. */
        findExisting(args: { courseIds: string[]; titles: string[] }): Promise<
          { ok: true; found: Array<{ courseId: string; title: string }>; unchecked: string[] } | { ok: false; message: string }
        >
        createQuizzes(args: {
          fileId: string
          tabId: string | null
          level: number | null
          picks: Array<{ index: number; title: string; engine: QuizEngine }>
          courses: CourseChoice[]
          jobId: string
          reviewed: boolean
        }): Promise<CreateQuizResult>
        /** The run in progress, or the last one, so a reloaded window can show it again. */
        currentRun(): Promise<CurrentRun | null>
        stopAfterCourse(jobId: string): Promise<void>
        onProgress(callback: (p: ProgressEvent & { jobId?: string }) => void): () => void
      }
      google: {
        signIn(options?: { useAnotherAccount?: boolean }): Promise<GoogleStatus>
        cancelSignIn(): Promise<boolean>
        signOut(): Promise<void>
        status(): Promise<GoogleStatus>
        verify(): Promise<GoogleCheck>
        onSignedOut(callback: () => void): () => void
      }
      drive: {
        listFiles(args: {
          scope: 'recent' | 'myDrive' | 'sharedWithMe' | 'folder' | 'search'
          folderId?: string
          query?: string
          mimeTypes?: string[]
          foldersOnly?: boolean
          pageToken?: string
          pageSize?: number
        }): Promise<{ files: DriveFile[]; nextPageToken?: string }>
        resolveUrl(
          url: string,
        ): Promise<{ ok: true; fileId: string; name: string; mimeType: string } | { ok: false; message: string }>
      }
      quiz: {
        readDoc(args: { fileId: string; tabId?: string; refresh?: boolean; level?: number | null }): Promise<ReadDocResult>
        reformat(args: { fileId: string; tabId?: string; useAi?: boolean; replaceTab?: boolean; level?: number | null; defaultPoints?: number | null }): Promise<ReformatResult>
        proposeRevision(args: { fileId: string; tabId: string; instruction: string }): Promise<ProposeRevisionResult>
        applyRevision(args: { proposalId: string; replaceTab?: boolean }): Promise<
          | { ok: true; stamp: string; url: string; fileId: string; name: string; tabId: string | null }
          | { ok: false; needsConfirm: true; message: string }
          | { ok: false; needsConfirm?: undefined; message: string }
        >
        discardRevision(): Promise<void>
      }
    }
  }
}
