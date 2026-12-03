# Authoring an interactive lesson

Use [Lesson 1.1](../syllabuses/algebra-beginners/intro.js) as the template for new Maths Academy lessons. Start with one large expression, equation, or diagram. Give each meaningful part a short name and explain it in plain language. Keep the **Read the callouts** glossary visible before guided exercises so the explanations are available without hovering. Let the learner choose each callout at their own pace.

## Build the interactive example

For expressions and equations, define named `scenes` with `[text, stepId]` tokens in display order. Each callout in `steps` has a stable `id`, a `label`, a `scene`, zero-based `focus` indexes, and a `callout` sentence. Reuse the same step for the symbol, its matching button, the highlight, and the glossary.

For a grouped idea such as **Terms**, highlight several tokens from one step. Label a letter standing for a number **Variable**. When the learner needs to find its value, explain in the callout that the variable is called the **unknown** in that equation. In 1.1, `x` in `4x + 7` can take different values. In 1.2, `x` in `x + 7 = 10` is the unknown because its value needs to make both sides equal. In 1.3, the variable already has a given value to substitute. Call `+`, `−`, `×`, and `÷` operators.

Keep stored lesson and `topic` IDs stable when inserting or reordering sections. Use the catalogue’s display number and the section’s position for labels. Linear Simultaneous Equations displays as Lesson 7 and keeps its stored lesson ID `9`. This keeps saved work with the right content.

Label the expressions on either side of the equals sign **Left side expression** and **Right side expression**, as in Lesson 1.2.

When a lesson teaches solving, add a `workedSolution` after **Read the callouts** and before guided exercises. Show the starting equation, the operation applied to both sides, and the simplified solution. Give each line a short explanation.

For a worked example with a given value, put the task in the `prompt` at the top of the example box. Use **find the value** or **evaluate** for expressions and **solve** for equations. In 1.3, the learner sees the expression first, then substitutes `x = 4` and calculates.

## Explain how the words become an expression

In exercise feedback, name the starting amount, explain what the operation does to that amount, and then show the expression. When a letter can take different values, use one small number to check the meaning after showing the general answer.

> `6a` means six times whatever number `a` represents. Adding 8 to that amount gives 8 more than `6a`. Thus, the expression is `6a + 8`. To check, try `a = 2`. Then `6a = 12`, and `6a + 8 = 12 + 8 = 20`. The result is 8 more than 12.

Use the same sequence in a callout when the learner selects an operator. For `4x + 7`, read `4x` as four times `x`, then explain that the plus sign adds 7 to that amount. Keep the worked numerical check in the feedback or in a separate callout so the first explanation stays easy to scan.

## Check the lesson before publishing

- Hover over each symbol with a mouse and check that the bubble names it.
- Focus each symbol with the keyboard and press Enter. On a phone, tap it. Each action should show the same explanation as the matching button.
- Check that the glossary is visible and the example fits on a phone without sideways scrolling.
- Follow the example with two guided questions that check understanding.

Use the [interactive expression browser test](../scripts/verify-interactive-expression.mjs) as a model for a new section’s checks.

## Write for an 11-year-old learner

Start with one visible action. Show how it changes the symbols, then name the rule. Write one short reason per line. For `2x + 3 = 11`, say “Subtract 3 from both sides. The sides stay equal.” Follow the worked problem with one the learner can finish, then give a fresh problem to try independently. Use small numbers while introducing a new idea.

Label each quantity directly, keep instructions next to the maths, and make every diagram understandable in text. Use the same wording for touch, hover, keyboard, and the reading glossary. During a learner trial, ask “What would you do first, and why?” Use their answer to see which step or word needs a clearer explanation.

In Lesson 3, the labelled tiles show three copies of `x` and one `−x` cancelling to leave two copies. Keep the constant visible in the expression while the variable terms are being grouped. When a typed answer has the right value but still needs collecting, tell the learner what to finish. Check equivalent collected answers such as `2x + 2` and `2 + 2x` against the same prompt.

In Lesson 4, label each product in the double-bracket grid so a learner can follow it with touch or a keyboard. Explain why each sign stays with its term before multiplying. In Lesson 5, use the same expansion operation to check a factorisation. Compare `2(6x + 9)` with `6(2x + 3)` and show that both numbers inside the first bracket still share 3.

In Lesson 6, use a balance to show the same operation on both sides. When translating a word problem, label the unknown quantity in the strip before writing the equation. For ordinary fractions, draw each whole at the same size and label the number of selected equal parts. Use brackets around fractions in typed multiplication and division prompts so the operation between them is clear.

In Lesson 7, show how a pair can satisfy the first equation and still miss the second clue. Read each equation on its own line, and keep separate `x` and `y` labels for the answer fields. In guided feedback, identify the correct value when only one matches. Ask the learner to put both values back into both original equations.

The [Core algebra build plan](../DEVELOPMENT_PLAN.md#core-algebra-build-plan) maps examples and assessment coverage for all seven lessons.

## Lesson 1 retrospective

Lesson 1 started as an interactive adaptation of the supplied course material. The first explanation placed too much reading on one card and covered expressions, equations, and substitution together. Review of the screen led to three guided sections with distinct jobs, followed by a quiz. Each revision was checked against the learner’s path through Learn, Exercises, and Progress. The [development changelog](../CHANGELOG.md) records the sequence of changes.

| Section | What we built | What to carry forward |
| --- | --- | --- |
| 1.1 Read an expression | Enlarged `4x + 7` and made its parts interactive. Hover, tap, keyboard focus, and the callout buttons use the same labels and explanations. | Start with one visual. Let the learner choose what to explore, and keep a short reading glossary visible for anyone who prefers to read. |
| 1.2 Read an equation | Gave the equals sign its own section and put a worked solution below the glossary. The solution shows the same operation on both sides and explains why it keeps them equal. | Give each section one clear learning goal. Name the maths precisely and explain what each step does. |
| 1.3 Write and evaluate expressions | Put the given value inside the example box and broke the example into Expression, Substitute, and Calculate. The word-to-expression feedback takes one small number to check the meaning. | Put the task next to the maths. Show one action at a time and explain the effect of the operation in the feedback. |
| 1.4 Lesson quiz | Added 10 questions from Lesson 1, guided corrections, and up to three stars. Numbering the quiz made it visible as the final step in the lesson and its progress popup. | Plan the learning sequence and assessment together. Keep the first score separate from corrections and test resume, star awards, and progress as one journey. |

### What to improve in the next lesson

- **Review terminology and examples early.** Lesson 1 took several rounds to settle the wording for Variable, Operator, and the two side expressions. Review the labels, descriptions, hints, and worked answers together before building a new section.
- **Map each taught skill to practice and quiz questions.** Lesson 1.1 teaches variables, operators, and terms, but its current generator asks directly about coefficients and constants. Include a coverage map in future plans and verify it across seeds. Record gaps separately from correctness checks.
- **Make guidance specific to the mistake.** Keep two correct answers as the guided goal, give a concise hint or worked step, and offer a different question that tests the same skill. Use the same question for quiz corrections so the learner can work through the mistake they made.
- **Preserve saved work as sections move.** Lesson 1.2 was inserted after substitution already had a saved topic ID. The displayed order became `0, 2, 1` internally while each learner’s existing attempts stayed with the right content. Derive section numbers from display order, and keep topic identity stable.
- **Test the whole journey on small screens.** Chrome simulations verified the lesson, exercises, corrections, stars, and saved state. The earlier WebKit run stalled before opening a page, and there is no recorded learner session or physical-device check in the changelog. Include those checks when validating Lesson 2.

The [Lesson 2 plan](../DEVELOPMENT_PLAN.md#lesson-2-algebraic-operations) applies these decisions to signed numbers and order of operations.
