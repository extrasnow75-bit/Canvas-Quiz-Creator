# Canvas Quiz Creator

**Draft KB Article**

## Introduction

The purpose of this tool is to save the course developer the work of building quizzes in Canvas one question at a time, and of reformatting a faculty member's questions by hand into the eCampus quiz template first.

Canvas Quiz Creator does three things:

* **Reads quiz questions from a Google Doc.** One Doc can hold several quizzes; each heading above a set of questions becomes a quiz.
* **Tidies poorly formatted questions** into the eCampus quiz template, in a Reformatted questions tab of the same Doc, with the latest changes highlighted. The original questions are never changed.
* **Creates the quizzes in Canvas**, as Classic Quizzes or New Quizzes, in one course or several at once.

**What changed in the latest version** is listed on the [release page](https://github.com/extrasnow75-bit/Canvas-Quiz-Creator/releases/latest), so this article does not carry version history.

**Every quiz is created unpublished.** The app copies the questions, answers and points it is given. It does not set due dates, availability, attempts or time limits, and it does not decide which answers are correct. **A person checks each quiz in Canvas before students see it.**

The app **adds** quizzes to a course. It never edits, replaces or deletes a quiz that is already there, and it never touches assignments, grades, submissions or students.

## The Tool

**This is a desktop app that you install on your computer.** It does not require any coding tools or know-how to use.

**Download:** [Canvas Quiz Creator releases page](https://github.com/extrasnow75-bit/Canvas-Quiz-Creator/releases/latest)

The release page offers three files, and its own **Download** section at the top names them and links them directly. Take the one for your computer:

* **Windows:** `Canvas-Quiz-Creator-WINDOWS-<version>.exe`
* **Mac — newer (2020 and later, Apple Silicon):** `Canvas-Quiz-Creator-MAC-APPLE-SILICON-<version>.dmg`
* **Mac — older (2019 and earlier, Intel):** `Canvas-Quiz-Creator-MAC-INTEL-<version>.dmg`

**If your Mac is only a few years old, take the newer one.** Every Mac sold since late 2020 uses Apple Silicon, so that is the right file for most people. To be sure: click the Apple menu, then **About This Mac**. A line reading **Chip — Apple M1**, M2, M3 or M4 means the newer file. A line reading **Processor** with Intel in it means the older one.

The **Assets** section further down the release page holds the same three files. Ignore the two **"Source code"** links beside them — GitHub adds those to every release automatically, and they are not the app.

**On Windows:** double-click the `.exe` to install. Windows will show a blue screen saying **"Windows protected your PC."** Click **More info**, then **Run anyway**. It appears because the app was built in-house rather than distributed through the Microsoft Store, not because anything is wrong with it. You will see it again each time you install a new version.

**On a Mac:** open the `.dmg` and drag **Canvas Quiz Creator** into the Applications folder shown beside it. The first time you open it, macOS will refuse — usually saying the app *"is damaged and can't be opened"* or is from an unidentified developer. The app is fine; macOS says this about anything not distributed through the App Store. Open **Terminal** (Applications → Utilities), paste this line, and press Return:

```
xattr -dr com.apple.quarantine "/Applications/Canvas Quiz Creator.app"
```

Then open the app normally. You need to do this once for each version you install.

## What You Need To Use The App

Everything here goes in the **Initial setup** panel at the top of the app. Each one is remembered, so this is a first-run job, not a daily one. The **Help Center** inside the app has the same instructions under **Setup**.

**Google sign-in — required**

The app reads the quiz questions from your Google Docs and writes the tidied questions to a Reformatted questions tab. 

Click *Sign in with Google*. Your normal browser opens. The first time, Google shows a warning that the app is unverified: choose *Advanced*, then Go to *Canvas Quiz Creator*. On the next screen, tick every box before choosing Continue — the app needs to read your Google Drive and edit Google Docs. Google asks you to sign in again about once a week; that is expected for apps still in testing.

Google sign-in is open to a limited list of users. As of this writing, all eCampus IDCs, QA, and developers have access. eCampusmaintenance also has access. To be added to the list, email gregsnow@boisestate.edu and request permission.

### A Canvas access token — required to create quizzes

A token is a long string of characters that acts as your ID and a password in one. You create your own:

There are instructions to create one inside the app itself in its Help Center. Alternatively, you can follow the instructions in the following article from Instructure: [How do I manage API access tokens in my user account?](https://community.instructure.com/en/en/kb/articles/662901-how-do-i-manage-api-access-tokens-in-my-user-account)

#### Canvas Token Safety

A Canvas token will allow the user to read every course you have access to. We recommend that you set an expiry date, make a token just for this app, and revoke it in Canvas when you stop using the app.

### A Gemini API key — optional

This is only needed for the two Gemini features: laying out questions the app's own rules could not fix, and changes you describe in plain English. Everything else works without a key. To get a Gemini API key, follow the link and instructions inside the app itself.

## Why Is This a Desktop App and Not a Website?

A Canvas access token acts *as you* in Canvas, across every course you can reach. Keeping it in a web page's storage would leave it readable by any browser extension with access to the page. In the desktop app the token lives in your computer's own keychain — Windows Credential Manager or the macOS Keychain — and the visible part of the app is never given it. Google sign-in and the Gemini key are kept the same way.

## What The App Does

The main screen is four steps, then *Upload to Canvas*.

### Step 1: Select Quiz questions

Choose the Google Doc from the built-in Google Drive list (Recent, My Drive, Shared with me, or search), or paste its link. The app reads the Doc and lists every quiz it finds. Choose another doc starts over; Read again picks up edits you have made in the Doc since.

### Step 2: Select Classic or New Quizzes

Choose *Classic Quizzes* or *New Quizzes* for every quiz at once, then change any single quiz in the *Build as* column if needed. A type a quiz cannot be built as is struck through, with the reason.

### Step 3: Check and fix the questions

Step 3 counts the questions that are ready, the problems the app can fix automatically, and the problems that need a person. It also lists anything to do in Canvas after uploading, such as adding an image, a hot spot question or questions from an item bank. The full list of what is fixed and what is ignored, with before-and-after examples, is in [Canvas Quiz Creator: How Poor Quiz Formatting Is Fixed](https://docs.google.com/document/d/153Y91yMG7FFzfrkw6O8oQRBavEzxgz9reg-13tpzdpg/edit).

### Step 4: Select Canvas courses to push quizzes to

Tick every course that should get the quizzes. The list shows the courses where you are a teacher, TA or designer, grouped by term; search by name or code, and tick **Show ended courses** to include past terms. Each quiz is created, unpublished, in every course you tick.

**Sandbox courses** (also known as Master courses or Blueprint courses) are marked. The courses linked to a Sandbox course get the quiz at its next sync, so ticking those courses as well gives them two copies — the app warns you.

### Upload quizzes to selected Canvas course(s)

Above the Upload to Canvas button, Ready to upload lists the quizzes (title, Classic or New, number of questions) and the courses they go to, with the total number of quizzes the upload will create. Upload to Canvas stays off until you tick Confirm your review above it: "I checked every question, answer and point value against the original." The box unticks itself, and says so, if the questions, the quizzes chosen or their quiz types change afterwards. The top of the Reformatted questions tab lists the questions with highlighted changes, quiz by quiz. If something else is missing, the line under the button says what.

While it runs, the app shows each quiz and course with its progress. **Stop after this course** finishes the course in progress and stops. When it finishes, each quiz has an **Open in Canvas** link. A failure in one course does not stop the others; if a quiz was partly created before a failure, the app says so and tells you to delete it before trying again. Uploading a quiz to a course it was already created in this session asks before making a second copy.

## What This App Does Not Do

* **It does not publish quizzes.** Every quiz is created unpublished.
* **It does not set quiz settings** — due dates, availability, attempts, time limits, shuffling, access codes or question groups. Set them in Canvas.
* **It does not decide which answer is correct.** It uses an asterisk, an answer line or answer key, Canvas's Correct Answer label, or one choice that stands out — and asks a person to check any answer it took from formatting. Gemini is never allowed to choose a correct answer.
* **It does not change a quiz that is already in Canvas.** Uploading again makes a second copy.
* **It does not change the faculty member's original questions.** Every fix goes to the Reformatted questions tab.
* **It does not build every Canvas question type.** See **Question Types** above.
* **It does not read Word documents yet.** The questions must be in a Google Doc. (Uploading a Word document is planned.)

## What You Have To Do After Using This App

* **Open each quiz in Canvas** (the **Open in Canvas** links) and check the questions, answers and points.
* **Add by hand** any question the app left out, and set up any type it does not build.
* **Set the quiz settings** — due date, availability, attempts, time limit — and **publish** it.
* **Delete any partial or duplicate quiz** the results warned about.
* **Delete the notes** under **Notes from the app** in the Reformatted questions tab once you have dealt with them, if the Doc is shared with the faculty member.

## Which Quiz Question Types the App Can Handle

Note that questions must be in the eCampus quiz template format: [Template Quiz](https://docs.google.com/document/d/140akYR1xZSXZq-2mk0zt5LP0uDtKmCth9BX8Hfs73Bo/edit?tab=t.0#heading=h.qet84pprm5t9).

| **Classic Quizzes** |  |  |
| :---- | :---- | :---- |
| **Canvas question type** | **eCampus template** | **Canvas Quiz Creator** |
| Multiple Choice | Yes (no Type line) | Builds it |
| True/False | Yes (no Type line) | Builds it |
| Multiple Answers | Yes (Type: MA) | Builds it |
| Essay | Yes (Type: E) | Builds it |
| Fill-in-the-Blank | Yes (Type: F) | Builds it |
| Matching | Yes (Type: MT) | Builds it |
| File Upload | Yes (Type: File) | Builds it. Classic has no calculator, file limit or file type settings, so those lines are ignored, with a warning |
| Multiple Drop-down | Yes (Type: MD) | Builds it |
| Text (no question) | Yes (Type: Text only) | Builds it |
| Numerical Answer | Yes (Type: Numeric) | Builds it, with one or more accepted answers (exact, margin of error, range, precision) |
| Formula | Reach out to the OCD | Not built: add it by hand in Canvas |
| Fill-in-Multiple-Blanks | Yes (Type: F, with [blank1], [blank2]) | Builds it as Fill In Multiple Blanks, or Multiple Dropdowns when every blank has a * choice |

| **New Quizzes** |  |  |
| :---- | :---- | :---- |
| **Canvas question type** | **eCampus template** | **Canvas Quiz Creator** |
| Multiple Choice | Yes (no Type line) | Builds it |
| True or False | Yes (no Type line) | Builds it |
| Multiple Answer | Yes (Type: MA) | Builds it |
| Essay | Yes (Type: E) | Builds it |
| Matching | Yes (Type: MT) | Builds it |
| Categorization | Yes (Type: Categorize) | Builds it |
| Numeric | Yes (Type: Numeric) | Builds it (exact response, margin of error, within a range, precise response) |
| File Upload | Yes (Type: File) | Builds it, with the calculator, file limit and file type settings |
| Text block (Text only) | Yes (Type: Text only) | Reads it, but leaves it out with a warning: add it by hand in Canvas |
| Ordering | Yes ([ordering] … [ordering]) | Builds it (items written in the correct order) |
| Fill in the Blank | Yes (Type: F; [blank1], [blank2] for several blanks) | Builds it, with typed answers or dropdown blanks. A typed answer is marked right only when it matches one of the listed answers exactly, so list every spelling you accept |
| Hot Spot | Yes ([hot spot]) | Not built: listed under To do in Canvas, to add by hand |
| Stimulus/Passage | Yes ([stimulus] … [stimulus]) | Not built: listed under To do in Canvas, to add by hand |
| Formula | Reach out to the OCD | Not built: add it by hand in Canvas |

Notes:

* The types of quiz questions that Canvas offers were checked in November 2026 against Instructure's guides (links under Related References).
* **Multiple Dropdowns in New Quizzes.** New Quizzes has no Multiple Dropdowns type; Instructure handles it as Fill in the Blank with the **Dropdown** answer type, and a Classic Multiple Dropdowns question becomes one when a quiz is migrated. The app asks you to build a quiz with Type: MD questions as Classic Quizzes.
* **Fill in the Blank in New Quizzes** has three answer types for each blank: **Open Entry**, **Dropdown** and **Word Bank**. Open Entry answers are matched with **Contains** or **Exact Match**.
* **"(manual build)"** in the template comes from the earlier quiz tool. This app builds those types except where the tables above say otherwise.
* **If the template says to reach out to the OCD**, do that before writing the questions, whatever the app can build.
* **Feedback**: the template's Feedback lines (Feedback for answer a:, General feedback:, Correct answer feedback:, Incorrect answer feedback:) are uploaded with each question, in Classic and New Quizzes.
* **Surveys**: put Quiz type: Survey (or Quiz type: Graded survey) under the quiz title, above the first question. No answer needs an asterisk, and the quiz is created as a Classic Quizzes survey.
* **Documents from Canvas Extractor Tools** follow the template, so the app reads them as they are. The extractor's notes about questions it could not bring across, and any images or equations, are listed in step 3 under To do in Canvas.
* The [Template Quiz (revised draft)](https://docs.google.com/document/d/1paArYgINZQW2fwsV5gFGH8bF7xUMbu4BvhbNIfzN77U/edit) has every layout above, including several blanks, feedback, ordering, passages, hot spots and surveys.

## How To Use The App

### First run only

Open **Initial setup**, sign in with Google, and paste your Canvas token (and, if you want the Gemini features, your Gemini key). All are remembered.

### Every run

1. Choose the Google Doc with the questions.
1. Choose Classic Quizzes or New Quizzes. Untick any quiz you do not want; check the titles.
1. If the app indicates that formatting needs to be fixed in the Google Doc, choose *Fix automatically*.
   1. Open the *Reformatted questions* tab, compare the highlighted lines with the original, read the *Notes from the app* at the end, and fix anything that needs a person in the Doc.
   1. If the app can't fix everything, you can ask Gemini (this needs a Gemini API key). After you choose Fix automatically, look for buttons that start with *Ask Gemini. . .*; Gemini's changes go into the same Reformatted questions tab, highlighted in light orange, for you to check. Earlier versions of the tab are in File → Version history.
   1. Choose *Read again*. Compare the quizzes with the original questions again.
1. Tick the course or courses.
1. Read Ready to upload, tick Confirm your review once you have checked the quizzes, then click *Upload to Canvas*.
1. Open each quiz in Canvas, check it, set its settings, and publish it.

## Updates To The App

The app checks for a newer version when it starts and shows a bar at the top if one exists. You can also check any time from **Help Center & More → Version & updates → Check for updates**, which says plainly if the check itself failed.

Updates are never installed automatically. Download the new version and install it over the old one — your Google sign-in, Canvas token and Gemini key are kept.

**On Windows: do not uninstall the old version first, and accept the folder the installer offers. Close Canvas Quiz Creator before you run the installer**, or Windows reports that files are in use and the install fails.

**On a Mac:** drag the new app into Applications and choose **Replace** when asked, then run the Terminal line under **The Tool** again.

## Related References

* [Canvas Quiz Creator: How Poor Quiz Formatting Is Fixed](https://docs.google.com/document/d/153Y91yMG7FFzfrkw6O8oQRBavEzxgz9reg-13tpzdpg/edit) — every fix, with before-and-after examples, and the formatting the app ignores
* [eCampus quiz template (Template Quiz)](https://docs.google.com/document/d/140akYR1xZSXZq-2mk0zt5LP0uDtKmCth9BX8Hfs73Bo/edit?tab=t.0#heading=h.qet84pprm5t9) — the question format and a template for each question type
* [Quiz reference documents (Google Drive folder)](https://drive.google.com/drive/folders/1_FpLDLQJFXBKk3Rf1HXsM9l3bXMy40rF?usp=sharing) — the quiz templates, the Quiz Questions Extraction Template, converting numbered lists, and the Classic and New Quizzes comparison
* [Canvas Extractor Tools](https://github.com/extrasnow75-bit/canvas-extractor-tools) — for getting quiz questions *out* of Canvas into a Google Doc
* [How do I create a quiz with individual questions? (Classic Quizzes)](https://community.instructure.com/en/kb/articles/660997-how-do-i-create-a-quiz-with-individual-questions) — Instructure
* [How do I create a quiz using New Quizzes?](https://community.instructure.com/en/kb/articles/661046-how-do-i-create-a-quiz-using-new-quizzes) — Instructure
* [How do I create a Fill in the Blank question in New Quizzes?](https://community.instructure.com/en/en/kb/articles/661054-how-do-i-create-a-fill-in-the-blank-question-in-new-quizzes) — Instructure
* [How do I create a Numeric question in New Quizzes?](https://community.instructure.com/en/en/kb/articles/661060-how-do-i-create-a-numeric-question-in-new-quizzes) — Instructure
* [How do I create a Multiple Dropdown quiz question?](https://community.instructure.com/en/en/kb/articles/661006-how-do-i-create-a-multiple-dropdown-quiz-question) — Instructure
* [How do I manage API access tokens in my user account?](https://community.instructure.com/en/kb/articles/662901-how-do-i-manage-api-access-tokens-in-my-user-account) — Instructure
* [What a Gemini API Key Is, and How and Why to Get One](https://docs.google.com/document/d/1Ce1gOTozOD3TGd8ntPz3oEWJjU-Y07K2akuIJHXnzHk/edit?tab=t.0#heading=h.xaazhwt982j4)

## Feedback

To request a feature or report a bug, use the [App Suggestions Document](https://docs.google.com/document/d/1qblbT2hRB1900n6Kzc9WkYCT8o_W583pu_UPZtWOpZ4/edit?tab=t.0), which is also linked from inside the app under Help Center & More.

# Maintenance

*Audience: whoever takes over this app. This section says where things are and why; the code comments carry the detail.*

## Getting the App Running

The code is at [github.com/extrasnow75-bit/Canvas-Quiz-Creator](https://github.com/extrasnow75-bit/Canvas-Quiz-Creator). It is an Electron app (electron-vite, React, TypeScript, Tailwind). With Node.js installed: npm install, then npm run dev to run it, npm test for the tests, and npm run typecheck.

Google sign-in needs the OAuth client secret in .env.local (MAIN_VITE_GOOGLE_CLIENT_SECRET; copy .env.example). The client ID is in electron/ipc/googleConfig.ts. **Never commit .env.local**: the repository is public, and Google revokes a committed secret, which stops every installed copy signing in. For releases the secret lives only in the GitHub repository secret MAIN_VITE_GOOGLE_CLIENT_SECRET.

## Where things are

| **What** | **Where** |
| :---- | :---- |
| Reading a Google Doc into lines (bold, highlight, underline, headings, Docs numbering) | electron/ipc/docLines.ts |
| Splitting a Doc into quizzes | electron/ipc/quizSplit.ts |
| Reading the template format into questions | electron/ipc/quizFormat.ts |
| The automatic fixes (no AI) | electron/ipc/reformat.ts, electron/ipc/docReformat.ts |
| Writing the Reformatted questions tab and its notes | electron/ipc/docsWrite.ts |
| Gemini's layout and Ask Gemini for this change, and the checks its work must pass | electron/ipc/aiReformat.ts |
| What is sent to Canvas for each question type | electron/ipc/quizPayloads.ts |
| The main screen (steps 1–4, Upload to Canvas) | src/components/QuizBuilder.tsx |
| Help Center | src/components/HelpCenter.tsx |
| Links the app may open | electron/ipc/externalLinks.ts (a link to a new site must be added here, or clicking it does nothing) |

## The rules not to break

* **The main process holds every credential.** The window never sees the Canvas token, the Google tokens or the Gemini key.
* **The original questions are never changed.** Fixes go to the Reformatted questions tab, written with Google's revision guard so a Doc edited in the meantime is not overwritten.
* **Nothing decides a correct answer that the faculty member did not mark.** Answers taken from formatting are flagged for a person; Gemini's work is refused if it adds a correct answer, new wording or a point value.
* **Every quiz is created unpublished.**

## Releasing a new version

* Set the new version in package.json (and package-lock.json).
* Rewrite RELEASE_NOTES.md as ## What's new in vX.Y.Z and the list of changes. The release build refuses to publish if it does not name the tag.
* Merge the changes into main.
* On GitHub: **Releases → Draft a new release**, create the tag vX.Y.Z on main, and publish. The workflow builds the Windows and Mac installers (about 3 minutes) and fills in the release page.
* Installed copies see the update bar the next time they start.

## Known gaps and open items

* Not built yet: text blocks and stimulus passages in New Quizzes, Formula in both quiz types, and hot spot questions (listed in step 3 for a person to add in Canvas). The New Quizzes fill in the blank format follows Canvas's item API and should be checked in the sandbox.
* Uploading a Word document instead of a Google Doc is planned (docs/BACKLOG.md).
* The Google consent screen is in Testing, so sign-in is limited to listed users and expires weekly.
* The Help Center links to this article's Google Doc until it is published in Confluence (KB_ARTICLE_URL in src/components/HelpCenter.tsx).

