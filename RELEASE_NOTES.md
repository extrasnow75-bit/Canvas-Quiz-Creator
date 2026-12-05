## What's new in v0.4.0

**Reads the revised Template Quiz and Canvas Extractor Tools documents**

- **Several blanks in one question.** Fill in the blank questions can have more than one blank, each with its own answers. Classic Quizzes gets a Fill In Multiple Blanks (or Multiple Dropdowns) question; New Quizzes gets a Fill in the Blank question with one blank per answer.
- **Feedback.** General, correct and incorrect feedback lines under a question, and feedback under an answer, are now sent to Canvas in both quiz types.
- **Surveys (Classic Quizzes).** A "Quiz type: Survey" or "Quiz type: Graded survey" line under the quiz title creates that kind of quiz. Survey questions don't need a correct answer. New Quizzes has no surveys, so the app explains this and asks you to choose Classic.
- **Ordering, passages and hot spots.** [ordering] blocks become ordering questions, [stimulus] blocks become a passage shown before the next question, and [hot spot] questions are listed under "To do in Canvas", because the image has to be added there.
- **More answers read correctly.** Numeric questions with several correct answers, matching questions with "Additional Distractors (optional)", and categorization questions with "Category 1:" style names.
- **Canvas Extractor Tools documents.** A quiz questions document from the extractor is split by quiz title, not by module heading. Its notes about images and equations appear under "To do in Canvas", and empty "No answer text provided." answers are left out.

**A person confirms before anything reaches Canvas**

- **Review box before Upload to Canvas.** Upload to Canvas stays off until you tick "I compared the quizzes with the original questions, including every answer and point value." It unticks itself if the questions, the quizzes chosen or their quiz types change afterwards. This replaces the per-quiz sign-off in step 3.
- **One tab for the app's changes.** Fix automatically and Gemini now both write to the Doc's "Reformatted questions" tab (yellow highlights for the app, light orange for Gemini), instead of making "Reformatted questions 2" or a separate "Revised by Gemini" tab. The original tab is never changed, and earlier versions are in File → Version history. If the tab may have been edited since the app wrote it, the app asks before replacing it.

**Help Center**

- The question types list covers the new layouts, and links to the revised Template Quiz. The revised Template Quiz is also in the Quiz reference documents folder.

**Please test in a sandbox course first.** Several blanks, feedback, surveys and New Quizzes fill in the blank have not yet been tried against a real Canvas course.
