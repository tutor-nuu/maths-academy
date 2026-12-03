# Development changelog

## 2026-12-03

- Created the eight-phase development plan and started Phase 1 with a static app shell, syllabus registry and versioned local settings.
- Passed the Phase 1 Chrome smoke test at 390 px under `/maths-academy/`. Verified all six navigation destinations, ten lesson titles, theme restoration and no horizontal overflow.
- Adapted the supplied Lessons 1–2 and Quiz 1 PDFs into four interactive learning segments, generated exercises and a seeded ten-question quiz. Verified all segments, hint display, reload restoration, scoring and saved quiz history in Chrome with simulated mobile touch. Tested 12,000 generated questions and 3,000 reproducible quizzes.
- Started Phase 3. Added bounded exact rational parsing and a collapsible working pad with per-question drawing and typed fractions. Verified drawing with a mouse, undo/redo, fraction editing with Tab, resize and reload in Chrome. The structured final-answer editor and algebraic answer forms are still pending.
- Compared GitHub projects and selected MathLive for the next input prototype. Added local learner profiles with independent saves and kept existing progress under Guest. Added an original adventure illustration to the home page.
- Verified the illustration at phone and desktop widths, profile isolation, and quiz restoration after reload and switching back to Guest. All seven existing automated tests passed.
- Piloted MathLive 0.111.4 in the first exercise of Lesson 1. Bundled the editor and fonts, preserved unfinished and marked fractions, and connected numeric input to exact rational validation. Nine automated tests passed. Verified the pilot in Chrome under `/maths-academy/` at simulated iPhone and iPad widths with non-local requests blocked. Playwright WebKit stalled before opening a page on macOS 14.5.
- Reworked Lessons 1–2 into numbered, single-section screens with large interactive expressions, replayable callouts and a progress dialog. Each section starts with two questions and requires two correct answers. A wrong answer offers a different question, and Replace question swaps the current prompt without scoring it. Verified callouts, locked direct navigation, replacement, reload, scoring and progression in a simulated Chrome phone viewport.
- Clarified the Lesson 1.1 callouts by contrasting a variable and a fixed constant in an expression, then using an equation to show an unknown to work out.
- Clarified that the equals sign joins two expressions to make an equation and says their values are the same.
- Added the homepage otter and gecko as page companions, with separate smiling and concerned cutouts. Correct answers get a small hop and “Nice work!” Incorrect answers get a concerned look and “Let’s work it out together.” Verified page placement, both expressions, reload and reduced motion in Chrome at phone width.
- Reposed both companions with their paws resting on the card edge. The incorrect-answer pose uses a lowered head and stays still. The celebration keeps the hop. Verified all three poses and reduced motion in Chrome.
- Added a companion picker that opens when the learner taps the character. The choice applies immediately without resetting the question and is saved per local profile. Verified touch, keyboard, reload and profile switching in Chrome.
- Removed the lesson grid from Home. The ten lessons are listed on Learn, reached through Explore lessons.
- Grouped the lesson list under Algebra for Beginners (Core) and Algebra (Extended). Existing lesson numbers and saved progress use the same IDs.
- Added separate Core and Extended subject cards to Home. Each card opens its own lesson list, and Learn still shows both groups.
- Reduced Home to two illustrated subject cards. Core keeps the original stepping-stone scene. Extended shows the companions on the final step at the same gate. Verified both card routes and responsive layout in Chrome.
- Shared the Core and Extended lesson cards across Learn, Exercises, and Quiz. Learn opens the first unfinished section and allows revisits. Exercises offers section selection and resume. Quiz builds ten questions from the chosen available lessons and keeps the unfinished quiz unless the learner confirms replacement. Lessons 3–10 are marked Coming soon.
- Stacked the two Home cards in a single centered column at every screen size.
- Revised the syllabus to seven Core lessons and six planned Extended lessons. Extended starts with a Core recap, with inequalities and quadratics taught entirely in Extended. Learn, Exercises and Quiz show the same prerequisites. Core completion is tracked per profile from finished guided sections.
- Removed the Explore lessons label from the Home cards. Titles sit to the left of the artwork on wide screens and below it on smaller screens.
- Widened Home cards to 80% of the shared page and header content width on desktop. Cards use the full available width on phones.
- Removed the Core prerequisite label from the Extended card on Home. The prerequisite remains visible inside the course.
- Added five idle postures per companion. Navigation draws from a shuffled rotation without immediate repeats or pose changes during an in-page update. Correct and incorrect answer artwork remains separate.
- Replaced Settings in the top navigation with Login. Learners can open an existing profile, create a nickname, or continue as Guest. The appearance control remains on the Login page and the old Settings link still works.
- Added a Module dropdown to Learn, Exercises and Quiz. Lessons appear after module selection. Home cards preselect their matching module in Learn, and Quiz retains lesson selections when switching modules.
- Made the expression and equation in Lesson 1.1 interactive. Symbols have hover and keyboard-focus bubbles and activate the same callouts as the lesson buttons. Added a visible reading glossary and documented the authoring pattern for future lessons.
- Split Lesson 1 into expressions (1.1), equations (1.2), and substitution (1.3). Added guided equation questions and kept saved substitution work attached to its original topic ID. Renamed the plus callout to Operator and introduced all four arithmetic operators.
- Standardized the lesson callouts, generated hints, linear-equation summary, and authoring wiki. An unknown is a variable whose value the learner needs to find.
- Replaced Lesson 1.2’s Check the answer callout with a three-step worked solution below the glossary and before the guided exercises.
- Added labelled icons for the maths keyboard, hint, question replacement, and working-pad controls. Made the maths editor available for final answers throughout exercises and quizzes, including questions with answer choices.
- Put the starting task inside Lesson 1.3’s example box, renamed its callouts Expression, Substitute, and Calculate, and removed callout playback from every lesson.
- Expanded Lesson 1.3 feedback for translating “more than” into an expression. It identifies the starting amount, shows what to add, and checks the result with a small number. Documented the pattern in the lesson authoring wiki.
- Added a larger companion celebration on the guided section completion screen. Verified the larger artwork, encouraging message, happy hop, and reduced-motion behavior in Chrome at phone width.
- Finishing the final guided section returns directly to Explore lessons with the same module selected. Finished lesson cards are marked Complete from saved section progress, and the companion celebrates on the lesson list.
- Moved Check answer below the final-answer field in exercises and quizzes. The answer tools stay on the right and use two columns on phones.
- Renamed the Lesson 1.2 equation callouts to Left side expression and Right side expression and documented the wording in the lesson authoring wiki.
- Renamed the Lesson 1.2 variable button and glossary label to Variable. The explanation says why the variable is called the unknown in that equation.
- Moved the lesson name beside the Maths Academy logo on Learn pages and below the logo on narrow screens. The numbered section is the main heading.
- Colored the lesson completion label and checkmark green in light and dark themes.
- Replaced the Progress placeholder with a lesson list for each started module. Progress uses the active local profile and recognises older guided exercises and section completions.
- Added a 10-question quiz to the end of each available lesson. The first star requires at least 8 correct answers and completed corrections. A first perfect attempt earns two stars and a second earns the third. Each lesson keeps its own quiz, corrections, and stars in the learner’s local profile.
- Made each lesson quiz its final numbered section. The section list and progress popup include Lesson 1’s quiz as 1.4 and show its lock and completion state.
- Added the Lesson 1 retrospective to the lesson authoring wiki and started the Lesson 2 revision plan, including a question coverage map and verification gates.
- Displayed earned quiz stars on the shared lesson cards in Learn, Exercises, and Quiz.
- Replaced View quiz result with Redo quiz. The button starts a fresh attempt and keeps earned stars.
- Added locally saved quiz histories. Lesson quizzes record the original score at submission, before corrections. Progress shows lesson and custom quiz counts and scores, and the lesson quiz results page shows the same lesson history.
- Matched the Redo quiz action’s text color and styling to Open lesson on the lesson card.
- Added and adversarially reviewed a seven-lesson Core build plan for an 11-year-old. Recorded simpler worked-example wording, quiz coverage, generator dispatch and grading checks in the plan and authoring wiki.
- Began Core implementation with Lessons 1 and 2. Added variable, operator and signed-term questions, a stepped number line, and worked examples for signed division and order of operations. Added deterministic question-family coverage for each lesson quiz, same-skill guided retries, and rotating question families in repeat practice. New questions carry versioned IDs, and unregistered lessons or topics cannot generate another lesson’s questions.
- Passed 30 automated tests and Chrome checks for both lesson quizzes, the 320 px number line, guided hints and retries, mixed quizzes, saved progress, maths tools, and companion reactions. The WebKit smoke test timed out after 30 seconds.
- Built Lesson 3 (Simplifying Expressions) with labelled algebra tiles, interactive callouts, guided practice, a square shortcut, and a 10-question quiz. Added exact one-variable polynomial marking that accepts reordered collected forms and gives specific feedback on equivalent expressions that still need simplifying.
- Changed narrow-screen glossaries to stack labels above definitions. Verified the Lesson 3 flow at 320 px, including answer entry, same-skill replacements, quiz stars, and saved scores.
- Built Lessons 4 and 5 with signed brackets, an interactive multiplication grid, common-factor examples and 10-question lesson quizzes. Added exact marking for expanded form and greatest-common-factor form, with feedback when an equivalent expression needs more work.
- Passed 45 automated tests. Verified both lessons in Chrome at 320 px, including keyboard navigation of the grid, equivalent answer forms, same-skill retries, quiz stars and saved scores. Reran the lesson menu, quiz correction and Lesson 3 browser checks.
- Built Lesson 6 with one-step and two-step equations, a card-pack word problem, equations with brackets and variables on both sides, and an ordinary-fractions review. Its 10-question quiz gives two questions per section, including a word problem and two fraction questions that rotate across attempts.
- Passed 51 automated tests. Verified Lesson 6 in Chrome at 320 px, including balance steps, the word-problem strip, equivalent fraction input, guided quiz corrections, and the original score after reload. Reran lesson-menu and Lessons 4–5 browser checks.
- Put Login at the top left with a nine-dot navigation menu beside it. The menu contains Home, Learn, Exercises, Quiz, and Progress and supports touch, keyboard, and Escape.
- Verified the new header in Chrome on desktop and at 320 px in dark mode. Checked active destinations, outside dismissal, return focus, local profile access, and lesson and quiz navigation. All 51 automated tests passed.
- Built Lesson 9, Linear Simultaneous Equations, completing the seven-lesson Core catalogue. It includes a table for checking two clues, worked substitution and elimination, separately saved and graded `x` and `y` fields, and a 10-question quiz. Core completion now shows that Extended content is coming soon while its recap remains unbuilt.
- Passed 55 automated tests, including unique solutions and balanced quizzes across all seven Core lessons. Verified Lesson 9 at 320 px in Chrome, including missing, swapped and partly correct answers, draft restoration, quiz corrections, custom quiz marking, and the Core completion state.
- Displayed Linear Simultaneous Equations as Lesson 7, including sections 7.1–7.4. Saved progress, quiz history, and links keep lesson ID `9`, and Extended keeps its E1–E6 labels.
- Increased the subject titles on the two Home cards at phone and desktop widths.

ImageGen prompt for `assets/adventure-islands.webp`:

> Wide landscape homepage illustration for Maths Academy, a browser algebra adventure for ages 10–12. On a sunny floating island, two original collectible creatures, a teal otter-like rock creature with coral fins and a lavender moth-like gecko with faceted wings, explore a stepping-stone obstacle course built from stacked geometric blocks. Art-directed 3D game diorama, matte stylized surfaces, grass green, sky blue, violet shadows, coral accents, clean silhouettes and charming expressions. Keep both creatures and the stepping stones centered for responsive cropping. Compose as a standalone illustration beside live webpage copy. Entirely original designs, no existing game characters, no logos, no words, no watermark.

### Companion artwork prompts

Built-in ImageGen extracted both creatures from the homepage art. Each extraction used this opening prompt and the matching creature description:

> Image 1 is the edit target. Extract the specified creature as a standalone transparent cutout for a small webpage companion. Preserve the exact silhouette, proportions, expression, colors, materials and original 3D shading. Keep the entire creature, centered and tightly framed with a little clear padding. Remove the other creature, scenery, sky, rocks, platform and scene shadows. Transparent alpha, no text, no props, no border.

> Keep only the teal otter creature leaping at the lower left. Include the cream muzzle and belly, coral tail and head fins, stone facets, whiskers and paws.

> Keep only the lavender winged gecko at upper center. Include the faceted lavender-and-peach wings, curled tail, brow frills and paws.

Each concerned cutout used its corresponding smiling cutout as the edit target:

> Image 1 is the edit target, the cutout of the teal stone-armored otter with coral fins for Maths Academy. Keep the creature’s exact identity, fins and whiskers, pose, size, colors, light, and position. Change only the facial expression from an open smile to a tiny closed-mouth frown with eyebrows gently raised in the middle, like sympathetic concern. It should still look friendly, no tears or extra symbols. Transparent alpha background with no glow or scenery, no text.

> Image 1 is the edit target, the cutout of the lavender crystal-winged gecko for Maths Academy. Keep the creature’s exact identity, wing and tail shapes, pose, size, colors, light, and position. Change only the facial expression from an open smile to a tiny closed-mouth frown with eyebrows gently raised in the middle, like sympathetic concern. It should still look friendly, no tears or extra symbols. Transparent alpha background with no glow or scenery, no text.

### Card-edge posture artwork

Final transparent WebP cutouts are `assets/companion-otter-rest.webp`, `assets/companion-otter-low.webp`, `assets/companion-gecko-rest.webp`, and `assets/companion-gecko-low.webp`.

Built-in ImageGen edited the matching smiling or concerned cutout using this prompt template. The character descriptions were “the teal stone-armored otter with coral fins” and “the lavender crystal-winged gecko”.

> Image 1 is the edit target. Repose [character] for a small Maths Academy companion that rests on a card edge. [Pose] Preserve its face design, proportions, signature colors, features, and 3D materials. Show the whole creature in a compact, wide three-quarter side view with a clear grounded horizontal contact line near the bottom. The website provides the ledge. Keep the background genuinely transparent, with no drawn ledge, glow, shadow, extra objects, words or watermark.

- Otter resting: “Replace the leap with a calm belly-down rest, belly and hips low, tail relaxed to the side, both forepaws resting flat on the same invisible horizontal ledge directly under its chest. Keep the head upright and the friendly smile.”
- Otter concerned: “Replace the leap with a low belly-down rest. Tuck its front paws together, lower its chin onto its paws, droop the fins a little, and let the tail rest flat beside the body. Keep its tiny, sympathetic frown.”
- Gecko resting: “Settle it in a relaxed, low perch. Rest both front paws on the same invisible horizontal ledge beneath its chest, ease the wings back toward the body and curl the tail beside it. Keep its head slightly lifted and its friendly smile.”
- Gecko concerned: “Settle it into a very low, grounded crouch. Lower its head to rest on its front paws, fold the crystal wings low along its back and rest the curled tail beside it. Keep the concerned eyes and tiny sympathetic frown.”

### Extended course artwork

Built-in ImageGen used the Core cover as the reference for `assets/adventure-gate.webp`.

> Image 1 is the reference for the original Maths Academy scene and characters. Create the next scene for a wide 16:9 course-card illustration. Move the camera and both creatures forward along the same stepping-stone path, so the gate that was far away at the upper right is now large and unmistakable directly ahead. The teal stone-armored otter with coral fins and the lavender gecko with pink-purple faceted wings and curled tail are both on the final broad step just outside the entrance, looking toward the arch in three-quarter view. Show both characters clearly and the whole arch’s coral diamond keystone. Keep the same beige block arch with its coral diamond, floating stone islands, grassy ledges, bright blue sky, soft sunny daylight and playful stylized 3D game diorama. The earlier stepped path visibly recedes behind them. Center the key subjects within the frame. No new characters, no text, no logos, no watermark.

### Rotating companion artwork

Built-in ImageGen reused each character's resting cutout as its edit target. The four new files for each character are `assets/companion-{otter,gecko}-{wave,stretch,curl,look}.webp`.

> Image 1 is the edit target. Create one new idle pose of the same [character] for Maths Academy. [Pose] Preserve the exact species, original face and proportions, signature colors, distinctive features and 3D shading. Show the full body in a compact readable silhouette, with the lowest paw or body edge aligned to an invisible flat horizontal ledge at the bottom. Transparent alpha background. No scenery, drawn ledge, cast shadow, glow, lettering, props or extra creatures.

Otter character description: “teal stone-armored otter creature with coral fins, cream muzzle and whiskers”.

- Wave: “Sit upright with hindquarters on the ledge and one forepaw raised in a friendly wave. Keep the other forepaw planted.”
- Stretch: “Do an unmistakable forward stretch with both forepaws reaching far ahead, belly down and tail stretched behind. Eyes gently closed.”
- Curl: “Curl into a compact crescent with the broad coral tail wrapped in front like a cushion and its chin on the tail. Eyes open and relaxed.”
- Look: “Turn its seated body toward the left and look back over its shoulder at the viewer. Show both hindquarters and the distinctive coral tail behind the shoulder.”

Gecko character description: “lavender gecko creature with peach-and-violet faceted crystal wings and a curled tail”.

- Wave: “Sit upright on the ledge with one forefoot planted and the other lifted in a friendly wave. Keep both wings folded.”
- Stretch: “Plant all four feet, lift both crystal wings high in a relaxed wing stretch, and raise its head. Show a clearly wider silhouette.”
- Curl: “Curl the whole body into a compact crescent with its curled tail close to its nose and its chin low. Fold the wings along the back and keep the eyes peacefully closed.”
- Look: “Sit at the ledge facing left and look back over its shoulder toward the viewer. Tuck the wings and show its curled tail from behind.”
