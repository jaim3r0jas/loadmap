# @loadmap/cli

## 0.48.1

No changes in this release.

## 0.48.0

No changes in this release.

## 0.47.0

No changes in this release.

## 0.46.0

### Minor Changes

- 66323a1: A scaling curve: `fit apiScale { curve: usl; points n rate { … } }` (language 1.7; `fitScaling` from
  `@loadmap/core/scaling`) fits the Universal Scalability Law to sizes and the capacity
  measured at each: contention and coherency, so twice the pods give less than twice the capacity and past a peak less.
  Call it like a fit, `measured(apiScale(pods), "req/s", …)`. The assumptions list it with its peak, in the page and in
  `loadmap check`, and a parameter it reads that reaches past the peak warns (`past-peak`). It never applies to a
  published figure.

  Docs: /language/controls/#fitted-costs

## 0.45.0

No changes in this release.

## 0.44.0

No changes in this release.

## 0.43.0

### Minor Changes

- 7b3620b: `loadmap ask <file> "<request>"` asks a language model for a change to a definition and shows it as a diff; `--write`
  writes it, `--commit` commits it. The model answers with operations by name, or with whole files; the change is laid
  out, compiled and checked before anyone sees it, a refused answer goes back to the model at most twice, and a capacity
  it writes must use a number you gave or say it is the assistant's guess. `@loadmap/dsl/assist` is the same assistant
  for any host: `createAssistant`, two adapters that need only `fetch` (`openaiCompatible`, `anthropic`), the providers
  by name, and `recorded` for tests.

  Docs: /in-your-editor/#ask-a-model
- 3e584b1: The Ask panel reaches the reader's metrics through `assist.data`: after **Connect**, the model may ask to look in
  them, each round of looks waiting for **Run** or **Run, and allow for this session**, and a measure an accepted change
  adds is read at once and drawn ("Drawn with your metrics"). `loadmap bridge` serves the metrics on localhost to one
  site, holding the address and the credentials.

  Docs: /api/editor/#ask
- 2fb0cda: An assistant can look in the reader's metrics before it writes a metric: `prometheusExplorer`, `explorersFromEnv` and
  `runExplore` in `@loadmap/providers` answer `search`, `labels` and `try`, read only and capped. `loadmap explore`
  runs one look; `loadmap ask --explore` runs the looks the model asks for and sends back what they read. The
  assistant's protocol has an `explore` block, and `contextText` says which stores the page can read.

  Docs: /live-data/#with-your-own-prometheus-or-grafana
- c50c688: Changes to a definition by name, across its files: `applyOperations()` in the new entry `@loadmap/dsl/ops` takes a
  list of operations (rename, set, unset, put, remove, connect, disconnect, move, and a part, a library or a variant
  added, renamed or removed) and applies all of them, or none when one is refused or a model that compiled no longer
  does. A removed box takes its edges and its place in routes with it; what a formula still reads of it is said. The
  language server offers two of them as refactorings (remove a statement, move it to a part of the model) and all of them
  through the command `loadmap.applyOperations`.

  Docs: /in-your-editor/#setup

### Patch Changes

- 7e1361a: `loadmap ask --explore` lets the model take four rounds of looks before it must answer, as the editor does (it took
  three).

## 0.42.1

No changes in this release.

## 0.42.0

No changes in this release.

## 0.41.0

No changes in this release.

## 0.40.0

No changes in this release.

## 0.39.0

No changes in this release.

## 0.38.1

No changes in this release.

## 0.38.0

### Patch Changes

- a538b85: Completion ranks by what the model already says. In a route, the stages an edge joins to the last one come first; the
  others come last and draw the edge they need when picked (in VS Code too, as an additional edit). `from:` offers the
  nodes that run no stage first, an edge leaves out what is drawn already and offers where a route goes next first, and
  `partitions`, `held` and a connection's `flows` offer the flows that pass there first. A box with one queue of another
  name is offered once, by its stage, and a subsystem never next to its own boxes. Completion's code is an entry of its
  own, which the editor loads the first time the text has the focus. The language server opens the list after `{` and `[` too.
- aca02dd: **`completions()` and `completionsAcross()` move to `@loadmap/dsl/completion`**: `import { completions } from
  '@loadmap/dsl/completion'`. The main entry no longer exports them (their types `Completion` and `Completions` stay):
  while it did, every bundler kept completion in the first load of a page that imports anything from `@loadmap/dsl`, and
  the editor, which now loads it with its first list, starts about 7 kB lighter.

## 0.37.0

No changes in this release.

## 0.36.0

No changes in this release.

## 0.35.0

No changes in this release.

## 0.34.0

### Minor Changes

- d77314a: A definition in several files, from `loadmap 1.3`, which this opens: a new definition starts with `loadmap 1.3`, and
  the templates and examples say it. A file stamped `loadmap 1`, `1.1` or `1.2` reads as it did, and one file is still
  a whole definition.
  - **Parts:** a model says `include "./shop.story.loadmap"`, the part `part of "./shop.loadmap"`. Its statements are the
    model's; it says the model's version.
  - **Libraries:** `library "…"` holds values (`let`, `fit`, `metric`, `measure`, `tier`, `published`), boxes with
    inputs and subsystems; a model takes them by name, `import "./platform.loadmap" { postgres; pool: podPool }`.
  - **Inputs:** `input pods = 3` in a library's box or subsystem, set in `with { … }` by the box that is `like:` it;
    `input flow main` takes a flow's name.
  - **Subsystems:** `subsystem orderLine "Orders" { like: pipeline; with { … } }` is several boxes as one, each named
    `orderLine.<name>`; with a `route:` of its own, a flow's route and an edge may name the subsystem.
  - **Variants:** `extends "./shop.loadmap"` is a model with other defaults and values.
  - `compile(source, { path, files })`: the host gives the files, the compiler reads none. A diagnostic and a symbol in
    another file carry `file`. New: `imports`, `gather`, `flatten`, and `definitionAcross`, `referencesAcross`,
    `renameAcross`, `hoverAcross`, `completionsAcross`.
  - A share link with more than one file is `#v2.`; one file still makes `#v1.`.
  - `loadmap check`, `pull`, `drift` and `record` read a definition with its files, inside the project root;
    `--format json` adds `file` to a diagnostic of another file. `loadmap fmt` on a model sets its parts' versions.
    New: `loadmap bundle <model.loadmap>` writes the definition as one file.
  - The language server and the VS Code extension: problems in the file they are in, definition, references and rename
    across a model's files, completion of paths, imports and inputs, a quick fix that imports a name, and the preview
    of a part (its model) and of a library (its own boxes).
  - The editor shows each file as a tab; `<LoadmapSource>` takes `files` and `path`.
  - A name with a dot (`a.b`) that is no table is now read as one name: where it names nothing, the error says so
    as before.
- 335c55d: Sizes, from `loadmap 1.2`: `KB`, `MB`, `GB` and `TB` after a number count in bytes, and a demand written with one is
  brought to the size its capacity counts in. `demand: flows.alerts * 1.5KB` against `estimated(20, "MB/s", …)` is
  megabytes a second, with no `/ 1000` to forget; a size against a capacity that names none is an error.
  `loadmap check --units fail` fails the run on a unit that disagrees (`unit-mismatch`), as `--inconclusive fail` does
  for an expectation that is not sure.

## 0.33.0

### Minor Changes

- af8d8d9: Every diagnostic has a code: the kind of problem (`unknown-name`, `missing-edge`, `unseen-loss`, …), which stays when
  its message is reworded. `Diagnostic` gains `code` and `data` (the names a quick fix needs), and `@loadmap/dsl` exports
  the list as `DIAGNOSTIC_CODES` (type `DiagnosticCode`); docs/dsl.md lists them under Errors. A host that builds its
  own `Diagnostic` now gives it a `code`. Quick fixes key on the code
  and read names from `data`, never from the message. The text output shows the code in brackets
  (`checkout.loadmap:24:17 error[unknown-name]: unknown flow "order"`); `loadmap check --format json` gives each
  diagnostic its `code`, `hint`, `endLine` and `endColumn`; a GitHub annotation is titled with the code, and `loadmap lsp`
  sends it. Ids in messages are quoted: `"orders" goes from "gateway" to "api", and no edge joins them`, `units of "o"
  too slow for their client at "a" vanish: …`.

### Patch Changes

- bb279a9: New names for words that meant two things. In `expect`, `target: 7` and `full: 50` were load multiples while
  `thresholds` and `autoscale` use `target` for a utilization; they are now `underTarget: 7` and `notFull: 50`
  (`underTarget: 7×` reads well). A metric's `min` (a sample count) is `minSamples`, a workers stage's `fill` (a
  placement, not a colour) is `placement`, and a connection's `max` (a capacity) is `accepts`. The new names are from
  loadmap 1.1. In a `loadmap 1.1` file the old ones still work and warn ("target is now underTarget"), with a quick fix
  that renames them, and `loadmap fmt` rewrites them; in a `loadmap 1` file they are that version's spelling, read as
  before, with no warning. TypeScript follows: `Expectation.underTarget` and `notFull`, `ConnectionDef.accepts`,
  `workers(…, { placement })` and `PullRequest.minSamples`, with the old names kept as `@deprecated`; a resolved workers
  stage and `compile(…).measures` give `placement` and `minSamples`. A snapshot file still says `min` beside its
  `samples`. A stage without a label now takes its component's `short` when no other stage runs that component, so the
  sentences and meters say "the gateway" without a second `pass "the gateway"`.

## 0.32.0

### Patch Changes

- 9cc0ccd: Connections in the language: `connection group { hop: topic -> pool; assign: exclusive; capacityPer: pod }`, with
  `owner`, `parts`, `members` and `flows: [orders]`, as `connections` does in TypeScript. What the model refuses about a
  connection is shown on its line; autocomplete, hover, rename and the outline know connections and the flows they list.
  A flow a connection lists twice counts once.
- 55c4e7f: Connections: `connections` in a model says how a stage reaches the next one on a route. `assign: 'exclusive'` gives each
  partition of the queue in front (or each of `parts`) one owner among the pool's workers or pods (or `members`): a Kafka
  consumer group. The component then runs out when its busiest member does: its utilization carries the spread (the
  busiest member's share of the work × the members), `ev.components[c].spread` says why, and owners left without a
  partition are named. `owner` and `capacityPer` (worker or pod) say what owns a part and what the capacity divides over;
  `flows` picks the flows it covers. An autoscaler still reads the plain utilization. `shared` (the default) changes no
  number. Each connection is listed with the assumptions.

## 0.31.0

### Minor Changes

- 11b78ee: `loadmap check --base origin/main` compares each definition with itself at a git ref, both against the same data
  (`--pull` reads the measures of both). It fails when the first limit's headroom drops by more than `--tolerance`
  (`10%` by default, or `0.5×`), when the first limit moves to another component without more headroom, or when a
  component crosses the target or 100 % from below at today's load; each is an annotation on the component's line.
  `--accept "<reason>"` turns them into warnings. `--comment <file>` writes the pull request comment (one sentence, what
  fails, each component's headroom before and after, the assumptions with their sources) behind a marker; the guide
  has a workflow that posts it and keeps it up to date, with fork pull requests checked against the committed
  snapshot. `compareDefinitions(base, head)` in `@loadmap/core` is the comparison, and the JSON result and the job
  summary carry it.
- 0ab6855: Every expectation ends pass, fail or inconclusive (`check()` gives `outcome` and `reasons`; `ok` is a pass).
  Inconclusive is an answer that rests on what is not known: it holds at the high edge of a ± but not at the low one, a
  component has no published benchmark, or measured data it reads is missing or too thin. `expect { …; severity: warn
  }` is reported and never fails a run. `loadmap check` reports an inconclusive expectation as a warning (it failed
  before when only a ± or a missing benchmark decided it); `--inconclusive fail` fails on it. `--pull` reads the
  measures first and checks against them, `--snapshot <file>` against a snapshot already written, `--dry-run` reports
  everything and exits 0, `--json <file>` (and `--format json`) writes the run's result keyed by the commit, and under
  GitHub Actions a table of the expectations goes into the job summary.
- 717b95e: `loadmap drift x.loadmap (--snapshot now.json | --pull) --history dir/` finds what moved in the measured data while
  no line of the definition did. Change points in each value across main's runs (E-divisive, kept only below a Welch
  t-test's `--p-value`, 0.001 by default, as Apache Otava), named by the latest deploy before them in `--markers`; each
  series against the last run's new points by a Mann-Whitney U test at 98 % with a 5 % dead zone (as Kayenta); and each
  measured value, fit slope (above) and the first limit's headroom (below) against the band of main's last 30 runs
  (`t_test`, `percentage` or `iqr`, as Bencher). It exits 1 on a drift and 3 when it cannot look; `--json` writes the result and `--issue` the body of an
  issue. The statistics are `@loadmap/core/drift` (`changePoints`, `compareWindows`, `mannWhitney`, `threshold`,
  `welch`), deterministic and with no dependencies. The guide has a nightly workflow that keeps the history in the
  Actions cache and one issue up to date.
- 9cf2028: A metric can read from Elasticsearch or OpenSearch: `elasticsearch { index: "auth-*"; query: '{"term": {"service":
  "{{ args.service }}"}}'; agg: rate }` reads an index as a date histogram at the step, documents per second (`rate`,
  the default) or per step (`count`), or the `avg`, `sum`, `min` or `max` of a `field`; `time` names the time field.
  A measure's argument goes into the query JSON escaped. The checker refuses a field aggregation without a field, a
  count with one, a query that is not JSON and an index that is not a name or a pattern. `elasticsearch()` in
  `@loadmap/providers` sends the search; a window where nothing matches is missing, not zero. `loadmap pull` takes
  `LOADMAP_ELASTICSEARCH_URL` with `LOADMAP_ELASTICSEARCH_API_KEY` (or a user and password). Both providers move a user
  and password written in the address into the header.
- de327ef: Latency as an output: `service` on a component (the seconds a unit takes when nothing waits) makes each stage it runs
  a queue whose time grows as service ÷ (1 − utilization); a flow's time through is the sum of its stages, fitted to a
  gamma per way and mixed over its ways, and `ev.latency` gives its mean, p50, p95 and p99. An expectation holds a
  percentile under a time, `{ flow: orders; p99: 0.5; target: 8 }`, on the pessimistic edge; `loadmap check --base`
  shows each flow's p99 against its base, and the Live panel each flow's p99.
- 0fb5d08: The language maps a model onto measured data, and `loadmap pull` reads it. A `metric` is a query written once
  (`prometheus { query: '…{{ args.job }}…' }`, with a `stat` and a `min` of samples); a `measure` is one use of it,
  with its arguments and a `fallback`, and its id is a capacity or a number as its fallback is (`capacity: apiCapacity`,
  `rate: orderRate * load`). A `fit` with `x` and `y` naming two measures is fitted from their series. `compile(source,
  { snapshot: fromSnapshot(parseSnapshot(text)) })` reads a snapshot; without one every measure is its fallback, and
  `compile(…).measures` lists each query with its arguments filled in. The checker names an unknown metric, an argument
  a query needs or never uses, a fallback that is neither a capacity nor a number; completion, hover, rename and the VS
  Code grammar know the new statements. The new `@loadmap/providers` reads Prometheus (`/api/v1/query_range`, one
  series per query, errors as data) and writes the snapshot (`pull`); `loadmap pull x.loadmap [--window 7d] [--step
  5m] [--to …]` writes `x.snapshot.json` next to the definition, with the address and the credentials from
  `LOADMAP_PROMETHEUS_URL` and `LOADMAP_PROMETHEUS_TOKEN` (or a user and password), never from the text.

## 0.30.1

No changes in this release.

## 0.30.0

No changes in this release.

## 0.29.0

No changes in this release.

## 0.28.0

No changes in this release.

## 0.27.0

### Minor Changes

- 4346ee1: The `.loadmap` language takes published figures: `published brokersRef kafka { edition: "2026-11"; brokers: 3; … }`
  names a component of the catalog and the conditions of its run, and `capacity: brokersRef` uses the figure. The
  checker names a component, condition, edition or figure that does not exist (and which component covers `redis`),
  warns when the conditions written match no published run, and says when a later edition has other figures;
  autocomplete offers the components, their conditions and the values their runs used, hover the figure with its
  conditions and source. The catalog loads only for a text that names it: `loadCatalog()` (and `needsCatalog(text)`)
  from `@loadmap/dsl`; `<LoadmapSource>`, the editor, the CLI and the language server load it themselves.

## 0.26.1

No changes in this release.

## 0.26.0

No changes in this release.

## 0.25.0

No changes in this release.

## 0.24.0

No changes in this release.

## 0.23.0

### Minor Changes

- b765c94: `loadmap lsp`: the language server protocol over standard input and output, so Neovim, Helix and any editor that
  speaks it get the docs' editor's help for `.loadmap` files: errors and failing `expect` lines as you type (after a
  pause), completion with snippets, hover with the values at the defaults (the last version without errors while the
  text has one), the arguments of a call, formatting, quick fixes as code actions, go to definition, references,
  highlights, rename (refused with the reason) and an outline of what the definition declares. One file at a time, the
  whole text on each change; nothing but Node, and no Playwright. The language guide shows the setup for Neovim and
  Helix.

## 0.22.0

No changes in this release.

## 0.21.0

No changes in this release.

## 0.20.0

No changes in this release.

## 0.19.1

No changes in this release.

## 0.19.0

No changes in this release.

## 0.18.0

No changes in this release.

## 0.17.1

No changes in this release.

## 0.17.0

No changes in this release.

## 0.16.0

No changes in this release.

## 0.15.0

No changes in this release.

## 0.14.0

No changes in this release.

## 0.13.0

No changes in this release.

## 0.12.0

No changes in this release.

## 0.11.0

No changes in this release.

## 0.10.0

No changes in this release.

## 0.9.0

### Patch Changes

- 7c5d7b3: Play tells the story on the diagram: the whole diagram first, then for each step a close-up on what it changes (the box
  it points at and any box it reshapes, several framed together), the change, and the whole diagram again for the step's
  `seconds`, with a short title on the board. A step's new `title` (`StoryStepDef.title`, `title:` in `.loadmap`) names
  it there; without one the title says what changes ("Users 1× → 20×"). The camera runs on the engine's clock and moves
  the view, never the board; with reduced motion it cuts. The component that runs out first wears a ring and a tag that
  breathe while the story plays and once it is past the target.

  `ref.playStory()` plays it on the engine's clock (`step()` advances it); `recordVideo({ story: true })` and
  `loadmap record --story` record it that way, from the defaults, the same options giving the same file. The controller
  gains `lm.cue`. A render React makes of older values no longer hands the engine their numbers.

## 0.8.0

No changes in this release.

## 0.7.0

No changes in this release.

## 0.6.0

### Minor Changes

- 56bdf56: `loadmap check`, `loadmap fmt` and `loadmap --help` run without Playwright: it is an optional peer dependency now
  (any version from 1.40), loaded only by `loadmap record`, so a CI step that only checks a model does not download a
  browser driver. A project that records installs it next to the command, `npm i -D @loadmap/cli playwright`, then
  `npx playwright install chromium`; `npx @loadmap/cli record` alone no longer finds it, since npx never installs an
  optional peer. Without it, `record` says so before doing any work.

## 0.5.0

### Patch Changes

- c1651c6: Full screen fits the screen without scrolling. The diagram stays on top, as wide as the screen; under it the verdict in
  one line (the load, how far the target holds, the first limit, how sure its capacity is) and the panels `fullScreen`
  lists in a compact form, side by side in a box the screen sizes: Live as small meters, where it runs out a line per
  component, the controls a line each, headroom as a sparkline, compare its first table, the assumptions a count. Rows
  that do not fit are left out whole and counted; each compact panel, "Why" and the assumptions open the panel whole over
  the diagram (its button closes it, and Esc in the overlay; the browser's own full screen takes Esc for itself). A phone
  shows one panel at a time under tabs, and pans the diagram in its own box. Nothing the load changes moves the board.

  A switch beside Close, or the F key, turns full screen into focus: the diagram, the story under it, and the verdict and
  the load slider when `fullScreen` lists them. `<Loadmap fullScreenMode="focus">` and `fullScreenMode: focus` in a
  `.loadmap` open full screen there (type `FullScreenMode`, default `'panels'`); the editor, the docs and the CLI viewer
  pass it on. The story bar gets Play: each step for its `seconds`, as `loadmap record --story` plays it, until the last
  or a value of the reader's own; its text keeps the room of the longest step.

  The controller has the state: `fullScreen`, `toggleFullScreen()`, `fullScreenMode`, `setFullScreenMode()`,
  `storyPlaying`, `setStoryPlaying()`. `<Loadmap>`'s `.lm-side` is now also `.lm-drawer`; a page of its own keeps its
  `.lm-side` under the board, in a box that scrolls on its own. `.lm-corner` is gone: nothing scrolls Close away.

## 0.4.0

### Patch Changes

- bca623f: Full screen shows the diagram as wide as the screen, and below it every panel of the page: the verdict, Live and
  where it runs out beside the controls, then the headroom chart, the scenarios compared and what it assumes; the whole
  view scrolls, and the diagram never moves with the load. `<Loadmap fullScreen={['verdict', 'live', 'controls']}>`
  keeps only the panels it lists (`LOADMAP_PANELS`, type `LoadmapPanel`), and `fullScreen: [verdict, live, controls]`
  in a `.loadmap` does the same in the editor, the docs and `loadmap record`. A diagram in a narrow column turns to run
  left to right in full screen. Scrolled down to the panels, Close waits in the corner. `<Loadmap>` now wraps each
  panel in a `div.lm-panel` (`data-panel` names it), and `.lm-more` is gone: CSS that selected a panel as a child of
  `.lm-side` needs `.lm-panel` in between.

## 0.3.1

No changes in this release.

## 0.3.0

### Minor Changes

- 294378d: Light editing for readers: `<LoadmapEditor layout="reader">` shows the diagram with an inspector (a box's label,
  capacity and parameters; the model's load, growth and flows), each change a small edit of the text, and a shared link
  opens that way on the docs site. `format()` and `loadmap fmt` (`--check` for CI) lay a definition out the one way.
  `<Loadmap onNodeClick selected>`; in the editor a click on a box selects its lines, and **Format** (Shift+Alt+F).

## 0.2.0

### Minor Changes

- 2a8118b: Building blocks: a cache stage (hits answered and sent back), an autoscaled workers pool (min, max, target; a pods
  meter), a rate limiter (`limit` with a `configured` capacity) and retries that settle past capacity (`retry` with a
  budget). `at.<stage>.<flow>` reads what reaches a stage, a component without a demand takes it, and four new
  templates show each block.

## 0.1.1

### Patch Changes

- Published from GitHub Actions with npm trusted publishing: every package now carries a provenance statement that ties
  it to its commit and workflow.
