# Maths Academy

A local-first mathematics practice app. The first syllabus is Algebra for Beginners.

From the parent directory, run `python3 -m http.server 8765` and open `http://localhost:8765/maths-academy/`. Serving from the parent exercises the same URL layout as GitHub Pages.

See `DEVELOPMENT_PLAN.md` for completion gates and `CHANGELOG.md` for current status.

With Node.js 24 or later, run `node --test` from this directory. The generator tests check prompt answers independently and verify Quiz 1 balance, uniqueness and seed reproduction.

Guided exercises and quizzes use MathLive for final answers. Its editor and fonts come from the pinned MathLive 0.111.4 package in `vendor/mathlive/`. Upstream license notices are included beside the assets.

With Playwright and its browser binaries available, run `node scripts/verify-mathlive.mjs chrome` or `node scripts/verify-mathlive.mjs webkit` against the local server. Set `PLAYWRIGHT_MODULE` to the absolute path to Playwright's `index.mjs` if it is installed outside this project. Set `MATHS_ACADEMY_DEVICE` to `iPad Mini` to rerun the Chrome check at tablet dimensions.

Run `node scripts/verify-learning-menus.mjs` for the Chrome walkthrough of section selection, exercise resumption, custom quizzes, and results.

See the [lesson authoring guide](wiki/lesson-authoring.md) in the project wiki for the template and checks for new interactive lessons.
