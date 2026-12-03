## What's new in v0.3.0

**Safer answers and fewer duplicate quizzes**

- **Fixed: a wrong answer could be marked correct.** Tidying a tab the app had already tidied could read the app's own yellow "changed" highlight as an answer mark.
- **Sign off each quiz in step 3.** The Checked column in step 2 is replaced by a tick box per quiz in step 3: "I compared this quiz with the original questions…". Step 3 stays amber with "N TO CHECK" until every quiz is signed off.
- **Quizzes already in Canvas.** Before uploading, the app asks Canvas whether each ticked course already has a quiz with the same title, and names them, so you can untick them or make second copies on purpose.
- **Sandbox/Master (Blueprint) courses.** The app now uses this name everywhere. If you tick one and also a course it syncs to, a warning names that course, because it would get two copies.
- **Gemini changes to answers and points.** "Ask Gemini for this change" no longer changes correct answers or points unless your request asks for that. When it does, you confirm those changes separately.
- **Guessed answers stay flagged.** The note to check an answer the app took from bold or highlighting is kept when a tab is tidied again, and when a quiz title contains " · ".

**Clearer screens**

- **Notes at the end of the Reformatted questions tab.** The questions come first. The notes are at the end under "Notes from the app", grouped by quiz, with repeated notes merged ("Questions 1–10: …").
- **Greyed-out quizzes are explained.** Step 2 says why a quiz can't be ticked yet and points to **Fix automatically**; such quizzes show "NEEDS TIDYING" and are ticked once tidying makes them readable.
- **New names:** "Choose the Google Doc", "Choose quizzes and quiz type", "Check and fix the questions", "Choose Canvas courses"; **Fix automatically (3)**; **Upload to Canvas**; **Ask Gemini for a specific change (optional)**, now inside step 3; **Answers and points the app read from the Doc**.
- **Ready to upload** lists the quizzes and courses before you upload, and counts only questions that will be created.
- **Results screen:** says what was created and what failed, lists the next steps in Canvas, and offers **Retry the failed courses only** and **Start with another Doc**.
- **Error messages** say in plain words what went wrong and what to do next.
- **Help Center:** reorganized, with Setup, Resources & training, Question types & formatting, a link to the KB article draft and the App Suggestions Document.

**Accessibility and security**

- Keyboard focus is no longer lost after Read again, Fix automatically, saving a token and similar actions. The Tab menu no longer reloads on every arrow key. Unticked quizzes are shaded and labelled instead of faded. The top bar and step headings wrap at large text sizes.
- A Doc with a line of thousands of spaces can no longer freeze the app.
- The installed app no longer accepts developer start-up options that could let other software use your sign-ins.
- This release page lists a fingerprint (checksum) for each installer, to confirm your download is genuine.
