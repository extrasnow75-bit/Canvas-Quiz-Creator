## What's new in v0.4.0

**Reads the revised Template Quiz and Canvas Extractor Tools documents**

- **Several blanks in one question.** Fill in the blank questions can have more than one blank, each with its own answers. Classic Quizzes gets a Fill In Multiple Blanks (or Multiple Dropdowns) question; New Quizzes gets a Fill in the Blank question with one blank per answer.
- **Feedback.** General, correct and incorrect feedback lines under a question, and feedback under an answer, are now sent to Canvas in both quiz types.
- **Surveys (Classic Quizzes).** A "Quiz type: Survey" or "Quiz type: Graded survey" line under the quiz title creates that kind of quiz. Survey questions don't need a correct answer. New Quizzes has no surveys, so the app explains this and asks you to choose Classic.
- **Ordering, passages and hot spots.** [ordering] blocks become ordering questions, [stimulus] blocks become a passage shown before the next question, and [hot spot] questions are listed under "To do in Canvas", because the image has to be added there.
- **More answers read correctly.** Numeric questions with several correct answers, matching questions with "Additional Distractors (optional)", and categorization questions with "Category 1:" style names.
- **Clearer mistakes.** An [ordering] or [stimulus] block with no closing line now ends at the next question with a message saying where to add it, instead of swallowing the rest of the quiz. "Quiz type: Survey" only counts above the first question. Blank and dropdown names must be letters, numbers, - or _, each used once. Feedback that runs onto a second line stays together, and "Feedback for answer c" goes to the answer written c).
- **Exact answers in New Quizzes fill in the blank.** A typed blank with one accepted answer is now marked right only on an exact match instead of allowing one typo, the same as Classic Quizzes. List any spellings you accept as extra answers.
- **Canvas Extractor Tools documents.** A quiz questions document from the extractor is split by quiz title, not by module heading. Its notes about images and equations appear under "To do in Canvas", and empty "No answer text provided." answers are left out.

**A person confirms before anything reaches Canvas**

- **"Confirm your review" before Upload to Canvas.** Upload to Canvas stays off until you tick "I checked every question, answer and point value against the original." It unticks itself, and says so, if the questions, the quizzes chosen or their quiz types change afterwards; a retry of failed courses keeps the tick. Pressing Upload to Canvas while the box is the only thing missing takes you to the box. This replaces the per-quiz sign-off in step 3, and step 3 shows "Review before upload" until the box is ticked.
- **A list of changed questions.** The top of the Reformatted questions tab lists, quiz by quiz, the questions with highlighted changes, so they can be found without seeing the colours.
- **Nothing written over new edits.** If the Doc is edited while the app or Gemini is working, nothing is written, so those edits are never undone. Choose Read again and try once more.
- **One tab for the app's changes.** Fix automatically and Gemini now both write to the Doc's "Reformatted questions" tab (yellow highlights for the app, light orange for Gemini), instead of making "Reformatted questions 2" or a separate "Revised by Gemini" tab. The original tab is never changed, and earlier versions are in File → Version history. If the tab may have been edited since the app wrote it, the app asks before replacing it.

**Help Center**

- The question types list covers the new layouts, and links to the revised Template Quiz. The revised Template Quiz is also in the Quiz reference documents folder.

**Please test in a sandbox course first.** Several blanks, feedback, surveys and New Quizzes fill in the blank have not yet been tried against a real Canvas course.
