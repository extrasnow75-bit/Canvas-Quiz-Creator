# **Canvas Quiz Creator**

## Draft KB Article

*Companion article to [Canvas Rubric Creator](https://github.com/extrasnow75-bit/Rubric-Creator-Desktop-App) and [Canvas Extractor Tools](https://github.com/extrasnow75-bit/canvas-extractor-tools). Extractor Tools takes quiz questions **out** of Canvas into a Google Doc; this app puts quiz questions from a Google Doc **into** Canvas.*

*Replaces: any instructions for the earlier quiz generator tool. (Add the link to the article being replaced.)*

# **Introduction**

The purpose of this tool is to save the IDC the work of building quizzes in Canvas one question at a time, and of reformatting a faculty member's questions by hand into the eCampus quiz template first.

Canvas Quiz Creator does three things:

* **Reads quiz questions from a Google Doc.** One Doc can hold several quizzes; each heading above a set of questions becomes a quiz.
* **Tidies poorly formatted questions** into the eCampus quiz template, in a new tab of the same Doc, with every changed line highlighted. The original questions are never changed.
* **Creates the quizzes in Canvas**, as Classic Quizzes or New Quizzes, in one course or several at once.

**What changed in the latest version** is listed on the [release page](https://github.com/extrasnow75-bit/Canvas-Quiz-Creator/releases/latest), so this article does not carry version history.

**Every quiz is created unpublished.** The app copies the questions, answers and points it is given. It does not set due dates, availability, attempts or time limits, and it does not decide which answers are correct. **A person checks each quiz in Canvas before students see it.**

The app **adds** quizzes to a course. It never edits, replaces or deletes a quiz that is already there, and it never touches assignments, grades, submissions or students.

# **⚒️The Tool**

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

## 🔑What You Need Before You Start

Everything here goes in the **Initial setup** panel at the top of the app. Each one is remembered, so this is a first-run job, not a daily one. The **Help Center** inside the app has the same instructions under **Setup**.

**1\. Google sign-in — required.** The app reads the quiz questions from your Google Docs and writes the tidied questions to a new tab. **Google sign-in is open to a limited list of users. To be added to the list, email gregsnow@boisestate.edu before your first use.**

> Click **Sign in with Google**. Your normal browser opens. The first time, Google shows a warning that the app is unverified: choose **Advanced**, then **Go to Canvas Quiz Creator**. On the next screen, **tick every box** before choosing Continue — the app needs to read your Google Drive and edit Google Docs. Google asks you to sign in again about once a week; that is expected for apps still in testing.

**2\. A Canvas access token — required to create quizzes.** A token is a long string of characters that acts as an ID and a password in one. You create your own:

> In Canvas, go to **Account → Settings**, scroll to **Approved Integrations**, click **\+ New Access Token**, give it a purpose such as "Canvas Quiz Creator," **set an expiry date**, and click **Generate Token**. **Copy the token immediately** — Canvas will not show it to you again.

The token gives the app exactly the Canvas access you already have — no more. It is stored encrypted on your own computer and is never sent anywhere except Canvas. Generate a token for this app rather than reusing one, and revoke it in Canvas when you stop using the app. **Remove token** in the app clears the copy on your computer; revoking in Canvas is what kills the token itself.

**3\. A Gemini API key — optional.** Only needed for the two Gemini features: laying out questions the app's own rules could not fix, and changes you describe in plain English. Everything else works without a key.

> Go to [Google AI Studio](https://aistudio.google.com), sign in with your Boise State account, click **Get API key** on the left, then **Create API key**. **Copy it immediately.**

Removing one of these (signing out of Google, removing the token or the key) does not affect the other two.

## 🖥️Why a Desktop App and Not a Website?

A Canvas access token acts *as you* in Canvas, across every course you can reach. Keeping it in a web page's storage would leave it readable by any browser extension with access to the page. In the desktop app the token lives in your computer's own keychain — Windows Credential Manager or the macOS Keychain — and the visible part of the app is never given it. Google sign-in and the Gemini key are kept the same way.

# **✅What The App Does**

The main screen is four steps, then **Upload to Canvas**.

## Step 1 · Quiz questions

Choose the Google Doc from the built-in Google Drive list (Recent, My Drive, Shared with me, or search), or paste its link. The app reads the Doc and lists every quiz it finds. **Choose another doc** starts over; **Read again** picks up edits you have made in the Doc since.

* **Several quizzes in one Doc:** the app splits the Doc at the heading level directly above the questions, and each heading becomes a quiz title. A heading that only names a place in the course (such as "[Module #]") under a quiz name, as in the Quiz Questions Extraction Template, is handled.
* **Tabs:** the app reads one tab at a time. A Doc the app has already tidied opens on its **newest** Reformatted questions or Revised by Gemini tab, and step 1 says which tab it opened. The original questions are still in the **Tab** menu. Quizzes spread across several tabs are uploaded one tab at a time.

## Step 2 · Which kind of quiz?

Choose **Classic Quizzes** or **New Quizzes** for every quiz at once, then change any single quiz in the **Build as** column if needed. A type a quiz cannot be built as is struck through, with the reason.

Each quiz has a tick box to include it, an editable title, and **Show questions** to preview what the app read, with any problems marked on the question. **A greyed-out quiz** is one the app cannot read yet — usually questions copied from Canvas without numbers or answer letters. A note above the list says so; the automatic fix in step 3 makes them readable, and they are ticked once it does.

## Step 3 · Check and fix the questions

Step 3 counts the questions that are ready, the problems the app can fix automatically, and the problems that need a person.

* **Fix automatically** (shown as **Tidy the formatting automatically** when nothing needs fixing) rewrites the questions in the eCampus template format into a new **Reformatted questions** tab of the same Doc, and opens it. No AI is used. Lines the app changed are highlighted. The app's notes — what to check and what still needs a person — are at the end of the tab under **Notes from the app**, grouped by quiz, and a line at the top says how many there are. If you can only view the Doc, the questions go to a new Doc in your My Drive instead.
* **Answer and point changes** are listed separately from formatting changes, because they change what students are graded on. Compare each with the original.
* **Points for questions with none:** if some questions have no Points line, step 3 offers a number (1 to start with). The automatic fix uses it; leaving it empty leaves those questions for a person.
* **Answers from formatting:** with no asterisk, a bold, highlighted or underlined choice is marked correct only when it is the only choice that stands out, and the question shows a warning until a person checks it. Green and purple highlights (eCampus workflow colours) are ignored. The full list of what is fixed and what is ignored, with before-and-after examples, is in [Canvas Quiz Creator: How Poor Quiz Formatting Is Fixed](https://docs.google.com/document/d/153Y91yMG7FFzfrkw6O8oQRBavEzxgz9reg-13tpzdpg/edit).
* **Checked:** on a Reformatted questions tab, each quiz needs its **Checked** tick — a person has compared the reformatted questions with the originals, including every answer and point value the app changed — before it can be uploaded.
* **Gemini, the last resort** (needs a Gemini key): **Ask Gemini to lay out what is left** handles quizzes the rules could not fix. Its work goes into a separate **Revised by Gemini** tab and has to pass the app's checks: no new or reworded text, no invented point values, and correct answers only where the faculty member marked them.
* **Request changes** (needs a Gemini key): describe a change in plain English. The app shows exactly what would change, with answer and point changes first, and writes it to the Revised by Gemini tab only if you choose **Use this version**.

## Step 4 · Canvas courses

Tick every course that should get the quizzes. The list shows the courses where you are a teacher, TA or designer, grouped by term; search by name or code, and tick **Show ended courses** to include past terms. Each quiz is created, unpublished, in every course you tick.

**Sandbox courses** (also known as Master courses or Blueprint courses) are marked. The courses linked to a Sandbox course get the quiz at its next sync, so ticking those courses as well gives them two copies — the app warns you.

## Upload to Canvas

Above the **Upload to Canvas** button, **Ready to upload** lists the quizzes (title, Classic or New, number of questions) and the courses they go to, with the total number of quizzes the upload will create. If something is missing, the line under the button says what.

While it runs, the app shows each quiz and course with its progress. **Stop after this course** finishes the course in progress and stops. When it finishes, each quiz has an **Open in Canvas** link. A failure in one course does not stop the others; if a quiz was partly created before a failure, the app says so and tells you to delete it before trying again. Uploading a quiz to a course it was already created in this session asks before making a second copy.

# **📝Question Types**

## The eCampus quiz template

Questions must be in the eCampus quiz template format: **Points:** and **Type:** go above each question, the question starts with its number and a parenthesis, and an asterisk goes **before** the letter of each correct answer.

```
Points: 2
1) What is the capital of France?
a) London
*b) Paris
c) Rome
```

A question with no **Type:** line is multiple choice (or true/false when the choices are True and False). The templates for each type are in the **Instructions and Question Type Templates** of the [eCampus quiz template (Template Quiz)](https://docs.google.com/document/d/140akYR1xZSXZq-2mk0zt5LP0uDtKmCth9BX8Hfs73Bo/edit?tab=t.0#heading=h.qet84pprm5t9), and in the app's **Help Center** under **Question types & formatting**.

## What Canvas offers, what the template covers, and what the app builds

Checked November 2026 against Instructure's guides (links under Related References).

**Classic Quizzes**

| Canvas question type | eCampus template | Canvas Quiz Creator |
| :---- | :---- | :---- |
| Multiple Choice | Yes (no Type line) | Builds it |
| True/False | Yes (no Type line) | Builds it |
| Multiple Answers | Yes (`Type: MA`) | Builds it |
| Essay | Yes (`Type: E`) | Builds it |
| Fill-in-the-Blank | Yes (`Type: F`) | Builds it |
| Matching | Yes (`Type: MT`) | Builds it |
| File Upload | Yes (`Type: File`) | Builds it. Classic has no calculator, file limit or file type settings, so those lines are ignored, with a warning |
| Multiple Drop-down | Yes (`Type: MD`) | Builds it |
| Text (no question) | Yes (`Type: Text only`) | Builds it |
| Numerical Answer | Reach out to the OCD | Builds it (exact, margin of error, range, precision) |
| Formula | Reach out to the OCD | Not built: add it by hand in Canvas |
| Fill-in-Multiple-Blanks | Not in the template | Not built: add it by hand in Canvas |

**New Quizzes**

| Canvas question type | eCampus template | Canvas Quiz Creator |
| :---- | :---- | :---- |
| Multiple Choice | Yes (no Type line) | Builds it |
| True or False | Yes (no Type line) | Builds it |
| Multiple Answer | Yes (`Type: MA`) | Builds it |
| Essay | Yes (`Type: E`) | Builds it |
| Matching | Yes (`Type: MT`) | Builds it |
| Categorization | Yes (`Type: Categorize`) | Builds it |
| Numeric | Yes (`Type: Numeric`) | Builds it (exact response, margin of error, within a range, precise response) |
| File Upload | Yes (`Type: File`) | Builds it, with the calculator, file limit and file type settings |
| Text block (Text only) | Yes (`Type: Text only`) | Reads it, but leaves it out with a warning: add it by hand in Canvas |
| Ordering | Reach out to the OCD | Builds it (items written in the correct order) |
| Fill in the Blank | Reach out to the OCD | Reads it, but leaves it out with a warning: add it by hand in Canvas |
| Hot Spot | Reach out to the OCD | Not built: add it by hand in Canvas |
| Stimulus/Passage | Reach out to the OCD | Not built: add it by hand in Canvas |
| Formula | Reach out to the OCD | Not built: add it by hand in Canvas |

Notes:

* **Multiple Dropdowns in New Quizzes.** New Quizzes has no Multiple Dropdowns type; Instructure handles it as Fill in the Blank with the **Dropdown** answer type, and a Classic Multiple Dropdowns question becomes one when a quiz is migrated. The app asks you to build a quiz with `Type: MD` questions as Classic Quizzes.
* **Fill in the Blank in New Quizzes** has three answer types for each blank: **Open Entry**, **Dropdown** and **Word Bank**. Open Entry answers are matched with **Contains** or **Exact Match**.
* **"(manual build)"** in the template comes from the earlier quiz tool. This app builds those types except where the tables above say otherwise.
* **If the template says to reach out to the OCD**, do that before writing the questions, whatever the app can build.

# **🛑What The App Does Not Do**

* **It does not publish quizzes.** Every quiz is created unpublished.
* **It does not set quiz settings** — due dates, availability, attempts, time limits, shuffling, access codes or question groups. Set them in Canvas.
* **It does not decide which answer is correct.** It uses an asterisk, an answer line or answer key, Canvas's Correct Answer label, or one choice that stands out — and asks a person to check any answer it took from formatting. Gemini is never allowed to choose a correct answer.
* **It does not change a quiz that is already in Canvas.** Uploading again makes a second copy.
* **It does not change the faculty member's original questions.** Every fix goes to a new tab.
* **It does not build every Canvas question type.** See **Question Types** above.
* **It does not read Word documents yet.** The questions must be in a Google Doc. (Uploading a Word document is planned.)

# **👷What You Have To Do After**

* **Open each quiz in Canvas** (the **Open in Canvas** links) and check the questions, answers and points.
* **Add by hand** any question the app left out, and set up any type it does not build.
* **Set the quiz settings** — due date, availability, attempts, time limit — and **publish** it.
* **Delete any partial or duplicate quiz** the results warned about.
* **Delete the notes** under **Notes from the app** in the Reformatted questions tab once you have dealt with them, if the Doc is shared with the faculty member.

# **📋How To Use It**

**First run only:** open **Initial setup**, sign in with Google, and paste your Canvas token (and, if you want the Gemini features, your Gemini key). All are remembered.

**Every run:**

1. **Step 1:** choose the Google Doc with the questions.
2. **Step 2:** choose Classic Quizzes or New Quizzes. Untick any quiz you do not want; check the titles.
3. **Step 3:** if anything needs fixing, choose **Fix automatically**. Open the new **Reformatted questions** tab, compare the highlighted lines with the original, read the **Notes from the app** at the end, and fix anything that needs a person in the Doc. Choose **Read again**. Tick **Checked** for each quiz once you have compared it.
4. **Step 4:** tick the course or courses.
5. Read **Ready to upload**, then **Upload to Canvas**.
6. Open each quiz in Canvas, check it, set its settings, and publish it.

# **🔧Troubleshooting**

| What you see | What to do |
| :---- | :---- |
| Some quizzes in step 2 are greyed out | The app cannot read their questions as written. Choose **Fix automatically** (or **Tidy the formatting automatically**) in step 3. |
| "No answer is marked correct" | Put `*` directly before the letter of the correct answer, like `*b)`, in the Doc, then **Read again**. |
| "b) and c) are highlighted. Put * before the correct answer(s)." | Several choices stand out, so the app will not guess. Add the asterisk in the Doc. |
| Fewer quizzes listed than the Doc has | A quiz heading with no questions under it is not listed. Check the questions are under their heading, and that you are on the right tab (**Tab** menu in step 1). |
| A quiz type is struck through in **Build as** | That kind of quiz cannot hold one of its question types (for example Categorization in Classic). Choose the other kind, or change the question. |
| "Canvas rejected your access token" | Tokens expire and can be revoked. Generate a new one under **Account → Settings** and save it in Initial setup. |
| A course is missing from step 4 | You need to be a teacher, TA or designer in it. Ended courses appear when you tick **Show ended courses**. |
| A quiz failed partway through | The results say whether part of the quiz was created. Delete it in Canvas before uploading again, or the course will have two copies. |
| Google sign-in asks again after about a week | Expected. Google ends sign-ins weekly for apps still in testing. Sign in again from Initial setup. |
| Google shows a warning screen the first time you sign in | Choose **Advanced**, then **Go to Canvas Quiz Creator**. |
| Google sign-in fails and there is no **Advanced** link | Your Google account is not on the list of users. Email gregsnow@boisestate.edu to be added. |
| Google keeps asking you to sign in, or says the app cannot read your Drive | A box was left unticked on the Google screen that asks what to allow. Sign out in Initial setup, sign in again, and tick every box. |
| The Gemini key is rejected | Check for a stray space at either end. If it still fails, create a new key in AI Studio. |
| Text is too small to read | Use the **Text size** buttons at the top of the window. |
| macOS says the app "is damaged and can't be opened" | Run the Terminal line under **The Tool** above, then open it again. |

# **🔄Updates**

The app checks for a newer version when it starts and shows a bar at the top if one exists. You can also check any time from **Help Center & More → Version & updates → Check for updates**, which says plainly if the check itself failed.

Updates are never installed automatically. Download the new version and install it over the old one — your Google sign-in, Canvas token and Gemini key are kept.

**On Windows: do not uninstall the old version first, and accept the folder the installer offers.** **Close Canvas Quiz Creator before you run the installer**, or Windows reports that files are in use and the install fails.

**On a Mac:** drag the new app into Applications and choose **Replace** when asked, then run the Terminal line under **The Tool** again.

# **📄Related References**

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

# **💭Feedback**

To request a feature or report a bug, use the [App Suggestions Document](https://docs.google.com/document/d/1qblbT2hRB1900n6Kzc9WkYCT8o_W583pu_UPZtWOpZ4/edit?tab=t.0), which is also linked from inside the app under **Help Center & More**.

---

# **🔩Maintenance**

*Audience: whoever takes over this app. This section says where things are and why; the code comments carry the detail.*

## Getting it running

The code is at [github.com/extrasnow75-bit/Canvas-Quiz-Creator](https://github.com/extrasnow75-bit/Canvas-Quiz-Creator). It is an Electron app (electron-vite, React, TypeScript, Tailwind). With Node.js installed: `npm install`, then `npm run dev` to run it, `npm test` for the tests, and `npm run typecheck`.

Google sign-in needs the OAuth client secret in `.env.local` (`MAIN_VITE_GOOGLE_CLIENT_SECRET`; copy `.env.example`). The client ID is in `electron/ipc/googleConfig.ts`. **Never commit `.env.local`**: the repository is public, and Google revokes a committed secret, which stops every installed copy signing in. For releases the secret lives only in the GitHub repository secret `MAIN_VITE_GOOGLE_CLIENT_SECRET`.

## Where things are

| What | Where |
| :---- | :---- |
| Reading a Google Doc into lines (bold, highlight, underline, headings, Docs numbering) | `electron/ipc/docLines.ts` |
| Splitting a Doc into quizzes | `electron/ipc/quizSplit.ts` |
| Reading the template format into questions | `electron/ipc/quizFormat.ts` |
| The automatic fixes (no AI) | `electron/ipc/reformat.ts`, `electron/ipc/docReformat.ts` |
| Writing the Reformatted questions tab and its notes | `electron/ipc/docsWrite.ts` |
| Gemini's layout and Request changes, and the checks its work must pass | `electron/ipc/aiReformat.ts` |
| What is sent to Canvas for each question type | `electron/ipc/quizPayloads.ts` |
| The main screen (steps 1–4, Upload to Canvas) | `src/components/QuizBuilder.tsx` |
| Help Center | `src/components/HelpCenter.tsx` |
| Links the app may open | `electron/ipc/externalLinks.ts` (a link to a new site must be added here, or clicking it does nothing) |

## The rules not to break

* **The main process holds every credential.** The window never sees the Canvas token, the Google tokens or the Gemini key.
* **The original questions are never changed.** Fixes go to a new tab, written with Google's revision guard so a Doc edited in the meantime is not overwritten.
* **Nothing decides a correct answer that the faculty member did not mark.** Answers taken from formatting are flagged for a person; Gemini's work is refused if it adds a correct answer, new wording or a point value.
* **Every quiz is created unpublished.**

## Releasing a new version

1. Set the new version in `package.json` (and `package-lock.json`).
2. Rewrite `RELEASE_NOTES.md` as `## What's new in vX.Y.Z` and the list of changes. The release build refuses to publish if it does not name the tag.
3. Merge the changes into `main`.
4. On GitHub: **Releases → Draft a new release**, create the tag `vX.Y.Z` on `main`, and publish. The workflow builds the Windows and Mac installers (about 3 minutes) and fills in the release page.
5. Installed copies see the update bar the next time they start.

## Known gaps and open items

* Not built yet: Fill in the Blank and text blocks in New Quizzes; Formula and Fill-in-Multiple-Blanks in Classic; Hot Spot, Stimulus and Formula in New Quizzes.
* Uploading a Word document instead of a Google Doc is planned (`docs/BACKLOG.md`).
* The Google consent screen is in Testing, so sign-in is limited to listed users and expires weekly.
* The KB article link in the Help Center is a placeholder until this article is published (`KB_ARTICLE_URL` in `src/components/HelpCenter.tsx`).
