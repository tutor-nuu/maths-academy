# Maths Academy development plan

Build and verify each phase in order. Record the checks and remaining gaps in `CHANGELOG.md`. The attached Maths Academy specification defines this project. The supplied course PDFs are references for original interactive lessons.

| Phase | Work | Acceptance gate |
| --- | --- | --- |
| 1. Foundation | Static shell, six destinations, syllabus registry, versioned storage | Run locally at `/maths-academy/`. Load ten lesson titles, navigate, and restore the selected theme. |
| 2. Working prototype | Interactive Lessons 1–2 and seeded Quiz 1 | Exercises give useful feedback. Quiz 1 has exactly ten distinct questions, balanced between lessons, and resumes after reload. |
| 3. Maths tools | Safe exact validation, structured input and a drawing pad | Verify mathematical equivalents, fraction navigation, pen input, resize and independent per-question workings. |
| 4. Full syllabus | Remaining Core lessons, Extended recap and expansions, and tier-aware quizzes | Core can be completed before Extended. The recap opens first. Preset and custom quizzes are balanced and save their question sets. |
| 5. Progress and reinforcement | First-attempt scoring, topic mastery, hints, review and backup | Original scores stay stable after retries. Check review, progress, JSON transfer and recovery. |
| 6. PWA | Relative manifest, icons, scoped worker and cache updates | App shell, content and practice work offline after the initial visit. |
| 7. QA | Maths invariants, generator stress tests and browser journeys | At least 1,000 questions per generator. Cover storage, responsive layouts, WebKit, keyboard and touch. Report simulated and physical-device results separately. |
| 8. Deployment | Verify GitHub identity and publish via Pages | Authenticated identity and remote match `tutor-nuu/maths-academy`. Verify HTTPS, asset paths and worker scope on the live site. |

## Algebra sequence

Complete the seven Core lessons before starting Extended. Core includes linear simultaneous equations and ordinary fraction review. Extended starts with a short mixed Core recap, then expands into advanced brackets and factorisation, algebraic fractions, inequalities, quadratics and linear–quadratic systems. Inequalities and quadratics are taught entirely in Extended. Preserve existing lesson IDs when changing where a lesson appears.

Use the [lesson authoring guide](wiki/lesson-authoring.md) for new sections. Verify that the interactive example and its readable callouts teach the same ideas before adding the exercises.

## Core algebra build plan

The target is an 11-year-old who can add and subtract whole numbers and recognise multiplication but may be new to signed numbers, fractions, and algebra. Start with a brief, optional check of the prerequisites. Offer a short example when the learner needs a reminder. Recommend catalogue order **1, 2, 3, 4, 5, 6, 9**, while keeping available Core lessons open for choice and review.

Lessons 1, 2 and 3 run in the app. Lessons 1 and 2 have expanded question banks, same-skill guided retries and new number-line examples. Lesson 3 adds labelled algebra tiles, typed simplification exercises, and a 10-question quiz. Its checker compares integer-coefficient polynomials in one variable exactly and checks that like powers have been collected. The next build step is Lesson 4, including checks for expanded answer form. Lessons 5, 6 and 9 remain planned.

### Lesson map

| Lesson | Sections in build order | How to explain and check it |
| --- | --- | --- |
| **1 · Introduction to Algebra** | 1.1 Read an expression. 1.2 Read an equation. 1.3 Write and evaluate expressions. 1.4 Lesson quiz. | Highlight `4`, `x`, `+`, and `7` in `4x + 7`. Show that `4x` means four times `x`. In `x + 7 = 10`, subtract 7 from both sides and check `x = 3`. Put `x = 4` beside the substitution example. Expand the question bank to directly assess variables, operators and signed terms alongside coefficients and constants. Cover reading an equation, solving it, translating words and substituting. |
| **2 · Algebraic Operations** | 2.1 Move on a number line. 2.2 Signs and order of operations. 2.3 Lesson quiz. | Show the start, movement and finish for `2 − (−3)`. Name the two minus signs separately. Compare `4 + 2 × 5` with `(4 + 2) × 5`. In the detailed plan below, cover exact signed division, powers, and left-to-right rules for operations of equal priority. |
| **3 · Simplifying Expressions** | 3.1 Spot like terms. 3.2 Collect like terms. 3.3 Multiply algebraic terms. 3.4 Lesson quiz. | Group a few labelled `x` tiles and number tiles. Like variable terms have the same letters raised to the same powers. Keep the sign attached when moving a term. Show `3x + 2 − x = 2x + 2`, then compare `2x + 3x = 5x` with `2x × 3x = 6x²`. Teach `x²` as `x × x` before using it. Assess unlike terms, signed coefficients, order-independent equivalent forms, and addition versus multiplication. |
| **4 · Expanding Brackets** | 4.1 Multiply every term in one bracket. 4.2 Expand with subtraction and negative multipliers. 4.3 Expand two simple brackets. 4.4 Lesson quiz. | Link each arrow or grid cell to one product. Read `3(x + 2)` as three groups of `x + 2`. Work through `−2(x − 3) = −2x + 6`, then use four cells for `(x + 2)(x + 3) = x² + 5x + 6`. Assess multiplying every term, preserving the sign, and collecting the middle terms. Keep double brackets to small integer constants and a single variable. |
| **5 · Factorisation** | 5.1 Find common factors. 5.2 Factorise with a common number. 5.3 Factorise with a shared letter. 5.4 Lesson quiz. | Reverse a familiar expansion. List the factors of 12 and 18, then expand `6(2x + 3)` to check that it gives `12x + 18`. Compare it with `2(6x + 9)`, which leaves a shared factor of 3 inside. Then use `4x² + 8x = 4x(x + 2)` to show the common letter. Include a subtraction example. Specify when the greatest common factor is required. Factoring quadratic trinomials and using difference of squares belong in Extended. |
| **6 · Linear Equations** | 6.1 Solve one-step equations. 6.2 Solve two-step equations and a short word problem. 6.3 Solve equations with brackets. 6.4 Solve with the variable on both sides. 6.5 Review ordinary fractions. 6.6 Lesson quiz. | Show the equation as a balance. For `2x + 3 = 11`, subtract 3 from both sides, divide both sides by 2, then substitute `x = 4` into the original. Use a strip diagram for a word problem, expand one bracket at a time, then show how subtracting the same variable term from both sides leaves a simpler equation. Keep earlier required solutions integral. In 6.5, use fraction strips for equivalence, common denominators, addition and subtraction, then review multiplying and dividing simple numerical fractions in separate examples. Reserve algebraic fractions for Extended. |
| **9 · Linear Simultaneous Equations** | 9.1 Read two clues and check a pair. 9.2 Substitute for one variable. 9.3 Eliminate one variable. 9.4 Lesson quiz. | Begin with two short clues about the same two quantities. Check small integer pairs in a table. Start substitution with `y = x + 2` and `x + y = 12`, so the learner replaces `y` with `x + 2` using a familiar skill. For elimination, use `x + y = 9` and `x − y = 3`. Add them to get `2x = 12`. Find the other value and check both originals. Include one word problem and offer scaling a whole equation as a stretch after basic elimination. |

### How to make the explanations easier

Use one main visual per worked example and one reason per step. Start with a familiar action, connect it directly to the symbols, then name the mathematical idea. After a complete worked example, show another with one step missing and let the learner choose or enter it. Use a short comparison to check the rule, such as changing a single sign or adding brackets. Adapt the Grade 4–8 guidance on visual representations and the algebra guide’s use of worked examples. [Grade 4–8 problem-solving practice guide](https://ies.ed.gov/ncee/WWC/PracticeGuide/16) · [IES algebra instruction toolkit](https://ies.ed.gov/ncee/rel/algebra-middle-and-high-school/)

| In learner-facing copy | Say it this way |
| --- | --- |
| Collect like terms | “Three copies of `x` minus one copy leaves two copies. `3x − x = 2x`.” |
| Expand a bracket | “The 3 multiplies both parts inside the bracket. That gives `3x` and `6`.” |
| Factorise | “3 divides both terms. Write one 3 outside the bracket and show what is left inside.” |
| Solve an equation | “Subtract 3 from both sides. The two sides stay equal.” |
| Eliminate | “Add the left sides and add the right sides. `+y` and `−y` add to zero, so we can find `x` first.” |

Keep **Read the callouts** visible, with the same language for touch, hover, and the keyboard. Give diagrams direct labels and a text description, and provide buttons for any drag interaction. Use physical area only for positive lengths. Show negative multipliers with signed arrows or labelled tiles. Use short instructions next to the maths, learner-controlled steps, and consistent terminology. Keep the companion beside the content and allow reduced motion. Ask the learner to explain a first step in their own words during a trial, then try a similar problem with different numbers and less help.

### Lesson quiz blueprint

| Lesson | Questions per guided section, in order | Coverage requirement |
| --- | --- | --- |
| 1 | 5 / 2 / 3 | Sample variable, operator, signed term, coefficient and constant directly. Include equation reading and solving, plus translation and evaluation. |
| 2 | 5 / 5 | Use the signed-number and order-of-operations families in the detailed plan below. |
| 3 | 3 / 4 / 3 | Include a contrast between same-letter terms with different powers, a negative coefficient when collecting, and a product where a letter repeats. |
| 4 | 4 / 3 / 3 | Include a single bracket, a sign error case, and the four products of a double bracket. |
| 5 | 2 / 4 / 4 | Include greatest-common-factor and shared-letter questions, plus one expansion check. |
| 6 | 2 / 2 / 2 / 2 / 2 | Include a word problem and cover the fraction families across different seeds. |
| 9 | 2 / 4 / 4 | Check a candidate pair against both equations. Include two solution methods and one short word problem. |

Each quiz samples all guided sections and reserves slots for the essential checks. Use seeded rotation for the remaining families and cover all families in guided practice and across the quiz seeds. For example, Lesson 6.5 has two quiz slots, so equivalent fractions, common denominators, and fraction operations rotate across attempts.

### Build sequence and acceptance gates

1. **Polish Lessons 1 and 2 first.** Check the planned question families against what is taught, and fill known gaps. Use the Lesson 2 section plan below. Verify the entire journey on both a narrow touch screen and desktop with a keyboard before expanding the module.
2. **Build Lessons 3, 4 and 5 in order.** Register generators by lesson and topic and reject unsupported pairs. Derive tests from enabled lesson metadata and check that each generated prompt tests its declared skill. Lesson 3 uses exact polynomial checking for typed expressions in one variable. For example, `2 + 2x` meets a collect prompt for `3x + 2 − x`. In Lesson 4, `6 + 3x` should meet an expand prompt for `3(x + 2)`. A greatest-common-factor prompt for `12x + 18` requires extracting 6 in full. Use selection for comparing terms with different letters, and mark each displayed option independently so a single-select item has exactly one correct choice.
3. **Build and verify Lessons 6 and 9 in order.** Reuse exact numeric marking for single solutions and ordinary fractions. For equations with a variable on both sides, generate unequal variable coefficients and check the solution in the original equation. Generate simultaneous equations from an intended integer pair, verify that the coefficient determinant is nonzero, and check both equations. Provide separately labelled `x` and `y` answer fields with per-field feedback. Cover swapped, missing and one-correct-value responses in tests.
4. **Apply the same authoring and coverage checks to every lesson.** For each section, define the skill, worked example, likely mistake, guided question family and quiz slot together. Offer three to five short practice prompts across the skill families. Two correct answers unlock the next section, with the remaining prompts available as optional practice. Choose the opening questions from different essential families when there is more than one, and keep replacement questions in the family being practised. Use a hint first, then a worked step and a fresh guided question. Follow the quiz quotas above and keep questions distinct. Corrections retain the original quiz score, and the existing three-star rule and local attempt history apply to every lesson.
5. **Run lesson and module checks before calling the build complete.** Independently check answer values and reasoning for at least 1,000 seeds per generator and difficulty. Check seeded reproducibility, answer forms, planned coverage, equivalent inputs, and invalid or incomplete input. Verify that a single-lesson quiz draws only from that lesson and that custom quiz combinations stay balanced across all seven. Exercise Learn, Exercises, Quiz and Progress through a full guided-to-quiz flow, including retries, reload and local profile isolation. Confirm the same maths is available using touch, keyboard and screen-reader text with reduced motion and no reliance on colour. Verify a 320 px layout. Run Chrome and Safari or WebKit checks, and record actual-device and learner trials separately from simulations. Review progression from Core to the Extended recap using both fresh and existing saves.

Keep existing lesson IDs, topic IDs, and saved question payloads. Build the new lessons through the shared content and quiz entry points. Keep guided section completion as the current unlock for a lesson quiz and the current Core-to-Extended gate. Use quiz results, stars, and corrections as distinct evidence of the learner’s performance.

## Lesson 2: Algebraic Operations

**Status:** The two guided sections and numbered quiz are implemented with the question families below. The supplied project specification and Lesson 2 PDF establish the content. The [Lesson 1 retrospective](wiki/lesson-authoring.md#lesson-1-retrospective) establishes the authoring and verification approach.

**Goal:** Use signed numbers on a number line, determine the sign of a product or quotient, and pick the next operation in a multi-step expression. Build on Lesson 1 by using a short negative-value substitution example after those skills are introduced.

| Section | Interactive teaching | Guided and quiz coverage |
| --- | --- | --- |
| **2.1 Move on a number line** | Use a number line with zero marked. Let learners select a start and see the direction, number of steps, and landing point. Pair `−3 + 5 = 2` with `2 − (−3) = 5`. Explain that the first minus in `2 − (−3)` is the subtraction operator and the minus inside the brackets is the sign of the number. | Start guided practice with a signed addition and a signed subtraction. Generate cases on both sides of zero, including crossing zero, landing on zero, and subtracting a negative. Use five quiz questions spread across these skills. |
| **2.2 Signs and order of operations** | For two nonzero numbers, matching signs give a positive product or quotient. Teach zero separately with `0 × (−6) = 0` and `0 ÷ 6 = 0`. Explain that division by zero is undefined. Use a tap-to-highlight sequence for the next operation. Compare `4 + 2 × 5 = 14` with `(4 + 2) × 5 = 30`, and show a power before addition. Give multiplication and division equal priority, and give addition and subtraction equal priority. Work left to right within each pair. End with an optional bridge, `2x + 7` when `x = −3`. | Start guided practice with one sign question and one operation-order question. Use five quiz questions, one each for signed multiplication or division, brackets, powers, equal-priority multiplication and division, and equal-priority addition and subtraction. Rotate multiplication and division in the sign question across quiz seeds. |
| **2.3 Lesson quiz** | Reuse the final numbered quiz section, corrections and stars. Unlock it after both guided sections are complete. | Generate 10 distinct Lesson 2 questions, using the coverage above. Rework the original missed questions with a hint and a worked solution. Preserve the first score and use the existing three-star rules. |

### Implementation and checks

1. **Review the maths and copy.** Prepare the example, callout, hint and worked solution together. Include look-alike mistakes such as moving left when subtracting a negative, treating multiplication as always coming before division, and treating addition as always coming before subtraction. Keep signed division exact and prevent division by zero.
2. **Build and check 2.1 first.** Keep stored topic `0`, reuse the number-line component and make the start, move and finish readable without animation. Test crossing zero, landing on zero, negative starts and subtraction of a negative. Verify hover, tap and keyboard access before extending 2.2.
3. **Extend 2.2 and the generators.** Keep stored topic `1` and stage its shorter worked examples within the same section. The current generator covers signed multiplication and a division-then-multiplication chain. Add the missing families and check that they appear in the intended guided sets and that a replacement question keeps the same skill. Keep saved attempts on their original questions when introducing new generator versions.
4. **Verify 2.3 end to end.** Check answer values and explanation steps independently for at least 1,000 seeds per section at each difficulty. Check that every lesson quiz has 10 distinct prompts and the planned family coverage. Walk through a wrong guided answer, replacement, both section unlocks, 2.3 corrections, star awards and reload. Verify phone and desktop layouts, keyboard and touch in Chrome, and rerun Safari or WebKit separately. Observe a learner trying the number-line interaction if a learner session is available.

## Reuse and learner profiles

- The first Lesson 1 exercise now trials [MathLive](https://github.com/arnog/mathlive). The editor and fonts are bundled locally. Chrome verified fractions, physical and virtual keyboards, persistence and a GitHub Pages-style subpath. Verify Safari compatibility before expanding the pilot. Evaluate [Compute Engine](https://github.com/cortex-js/compute-engine) for symbolic comparison. Keep explicit domain and answer-form checks in question validation.
- [Perseus](https://github.com/Khan/perseus) offers a fuller exercise renderer with a React toolchain. [Mathigon Studio](https://github.com/mathigon/studio) runs a Node.js server. The component approach fits the existing static app and syllabus structure.
- Offer Guest and named local profiles with separate saves. Keep the original browser save under Guest. Profiles provide convenient switching on a shared device.
- Google sign-in requires an OAuth web client registered for the app's browser origins. Decide whether Google should identify a local profile or also support cross-device restore before adding Google permissions. A separately authorized [Drive app-data backup](https://developers.google.com/workspace/drive/api/guides/appdata) is a possible cross-device option. Lessons, marking and everyday saving run in the browser.
