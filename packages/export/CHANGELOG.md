# @loadmap/export

## 0.48.1

### Patch Changes

- Updated dependencies [544fb46]
  - @loadmap/core@0.48.1
  - @loadmap/react@0.48.1

## 0.48.0

### Patch Changes

- Updated dependencies [61dc846]
  - @loadmap/react@0.48.0
  - @loadmap/core@0.48.0

## 0.47.0

### Patch Changes

- Updated dependencies [3c5c29f]
- Updated dependencies [1604406]
- Updated dependencies [253c67e]
- Updated dependencies [4613370]
- Updated dependencies [3b4c2d3]
- Updated dependencies [0d5900f]
- Updated dependencies [8b007aa]
- Updated dependencies [7dca4d6]
- Updated dependencies [65f637c]
- Updated dependencies [7068652]
- Updated dependencies [59e9179]
- Updated dependencies [47d5230]
- Updated dependencies [3d5a64f]
- Updated dependencies [a1b9a99]
- Updated dependencies [9c0e192]
- Updated dependencies [732644f]
- Updated dependencies [1aac4d6]
- Updated dependencies [785b621]
- Updated dependencies [4f3a2e4]
- Updated dependencies [c0ac379]
  - @loadmap/core@0.47.0
  - @loadmap/react@0.47.0

## 0.46.0

### Patch Changes

- Updated dependencies [b547540]
- Updated dependencies [37f77bd]
- Updated dependencies [c5a8b15]
- Updated dependencies [00a1e85]
- Updated dependencies [f9b0d92]
- Updated dependencies [aaa4f91]
- Updated dependencies [f89851d]
- Updated dependencies [a993b1b]
- Updated dependencies [9222ee2]
- Updated dependencies [66323a1]
- Updated dependencies [56e90eb]
- Updated dependencies [a4b725f]
- Updated dependencies [0aef603]
- Updated dependencies [3f8470d]
  - @loadmap/core@0.46.0
  - @loadmap/react@0.46.0

## 0.45.0

### Patch Changes

- @loadmap/react@0.45.0
  - @loadmap/core@0.45.0

## 0.44.0

### Patch Changes

- @loadmap/core@0.44.0
  - @loadmap/react@0.44.0

## 0.43.0

### Patch Changes

- @loadmap/react@0.43.0
  - @loadmap/core@0.43.0

## 0.42.1

### Patch Changes

- Updated dependencies [34d855c]
  - @loadmap/react@0.42.1
  - @loadmap/core@0.42.1

## 0.42.0

### Patch Changes

- @loadmap/react@0.42.0
  - @loadmap/core@0.42.0

## 0.41.0

### Patch Changes

- Updated dependencies [ce9f9f1]
- Updated dependencies [24b0fbe]
- Updated dependencies [ef6ebc7]
- Updated dependencies [b29a957]
- Updated dependencies [b29a957]
  - @loadmap/react@0.41.0
  - @loadmap/core@0.41.0

## 0.40.0

### Patch Changes

- @loadmap/react@0.40.0
  - @loadmap/core@0.40.0

## 0.39.0

### Patch Changes

- @loadmap/react@0.39.0
  - @loadmap/core@0.39.0

## 0.38.1

### Patch Changes

- @loadmap/core@0.38.1
  - @loadmap/react@0.38.1

## 0.38.0

### Patch Changes

- Updated dependencies [7bd53ff]
  - @loadmap/core@0.38.0
  - @loadmap/react@0.38.0

## 0.37.0

### Patch Changes

- Updated dependencies [10197af]
- Updated dependencies [2e0108e]
- Updated dependencies [9105983]
  - @loadmap/core@0.37.0
  - @loadmap/react@0.37.0

## 0.36.0

### Patch Changes

- @loadmap/react@0.36.0
  - @loadmap/core@0.36.0

## 0.35.0

### Patch Changes

- Updated dependencies [379e4b8]
- Updated dependencies [035f607]
- Updated dependencies [32d5683]
  - @loadmap/react@0.35.0
  - @loadmap/core@0.35.0

## 0.34.0

### Patch Changes

- Updated dependencies [d77314a]
  - @loadmap/react@0.34.0
  - @loadmap/core@0.34.0

## 0.33.0

### Patch Changes

- Updated dependencies [189d8db]
- Updated dependencies [9065003]
- Updated dependencies [91c3aad]
- Updated dependencies [8b8bfca]
- Updated dependencies [bb279a9]
  - @loadmap/core@0.33.0
  - @loadmap/react@0.33.0

## 0.32.0

### Patch Changes

- Updated dependencies [f2c3fd3]
- Updated dependencies [c302028]
- Updated dependencies [9cc0ccd]
- Updated dependencies [53b93be]
- Updated dependencies [7f55166]
- Updated dependencies [55c4e7f]
  - @loadmap/core@0.32.0
  - @loadmap/react@0.32.0

## 0.31.0

### Patch Changes

- Updated dependencies [11b78ee]
- Updated dependencies [0ab6855]
- Updated dependencies [717b95e]
- Updated dependencies [de327ef]
- Updated dependencies [b9b71c3]
- Updated dependencies [0097fc9]
- Updated dependencies [ed5d6d2]
  - @loadmap/core@0.31.0
  - @loadmap/react@0.31.0

## 0.30.1

### Patch Changes

- @loadmap/react@0.30.1
  - @loadmap/core@0.30.1

## 0.30.0

### Patch Changes

- Updated dependencies [1f11726]
  - @loadmap/core@0.30.0
  - @loadmap/react@0.30.0

## 0.29.0

### Patch Changes

- a71e332: Every tier lane is filled: the first, third… in the new theme token `--lm-tier-base`, the others in `--lm-tier`, with
  the lane shades and headers a step apart in both themes. `lanes: striped` (`lanes: 'striped'` in the view) brings back
  every other lane clear. A tier can have a colour of its own, `tier data "Data" { fill: "#e6f2ec"; fillDark: "#1c2b26" }`
  (`fill` and `fillDark` beside its `label` in TypeScript); without `fillDark`, dark keeps the colour's hue as dark as the
  theme's lanes, and `fillDark` alone leaves light the theme's. In a definition a colour is hex, `rgb()` or `hsl()`:
  `compile` refuses anything else, such as a `url(…)` that would fetch from a shared link, and now also what only looks
  like one (`"#12345"`, `"rgb(1)"`), for flows' colours too. Exports write a lane's own colours in rgb, as they write the
  theme's tokens.

  In the editor, **View** switches the lanes' fills and the canvas's dot grid (`grid: false`, read only by the editor),
  which now shows through the lanes; the model's tab gives each lane a light and a dark colour, and Reset takes them out.
  Each is one edit of the text: `setProperty` writes, changes or takes out a property of the definition or of a tier.
- Updated dependencies [a71e332]
  - @loadmap/react@0.29.0
  - @loadmap/core@0.29.0

## 0.28.0

### Patch Changes

- @loadmap/react@0.28.0
  - @loadmap/core@0.28.0

## 0.27.0

### Patch Changes

- 6408be2: A component catalog: `published(kafka, { brokers: 3, … })` is a fourth kind of capacity, the figure published for a
  component (Apache Kafka, RabbitMQ, Valkey, etcd, CockroachDB, ClickHouse, NGINX, HAProxy, CoreDNS, Kubernetes, and
  more) under the conditions it was run with, its source linked, its version and who ran it kept as metadata. The data
  is `@loadmap/core/catalog` (or `@loadmap/react/catalog`), off every first load; editions pin the numbers. A figure is
  a best case (a `margin` only lowers it), a published limit is exact, and a configuration no run matches gets no number:
  the component is not ranked, the verdict says why, and an expectation that depends on it fails.
- Updated dependencies [6408be2]
- Updated dependencies [4346ee1]
  - @loadmap/core@0.27.0
  - @loadmap/react@0.27.0

## 0.26.1

### Patch Changes

- Updated dependencies [108ff09]
- Updated dependencies [0d5fa74]
- Updated dependencies [8aba396]
- Updated dependencies [08d4af1]
- Updated dependencies [42d7068]
- Updated dependencies [43a38f2]
  - @loadmap/react@0.26.1
  - @loadmap/core@0.26.1

## 0.26.0

### Patch Changes

- Updated dependencies [e4884f9]
  - @loadmap/react@0.26.0
  - @loadmap/core@0.26.0

## 0.25.0

### Patch Changes

- Updated dependencies [46b101d]
- Updated dependencies [1d0cc1f]
  - @loadmap/react@0.25.0
  - @loadmap/core@0.25.0

## 0.24.0

### Patch Changes

- Updated dependencies [37f2425]
  - @loadmap/react@0.24.0
  - @loadmap/core@0.24.0

## 0.23.0

### Patch Changes

- @loadmap/react@0.23.0
  - @loadmap/core@0.23.0

## 0.22.0

### Patch Changes

- @loadmap/react@0.22.0
  - @loadmap/core@0.22.0

## 0.21.0

### Patch Changes

- @loadmap/react@0.21.0
  - @loadmap/core@0.21.0

## 0.20.0

### Patch Changes

- @loadmap/core@0.20.0
  - @loadmap/react@0.20.0

## 0.19.1

### Patch Changes

- @loadmap/core@0.19.1
  - @loadmap/react@0.19.1

## 0.19.0

### Patch Changes

- @loadmap/core@0.19.0
  - @loadmap/react@0.19.0

## 0.18.0

### Patch Changes

- Updated dependencies [49ca1e8]
- Updated dependencies [9fab44b]
  - @loadmap/react@0.18.0
  - @loadmap/core@0.18.0

## 0.17.1

### Patch Changes

- Updated dependencies [82906fb]
  - @loadmap/react@0.17.1
  - @loadmap/core@0.17.1

## 0.17.0

### Patch Changes

- Updated dependencies [4d2870e]
  - @loadmap/react@0.17.0
  - @loadmap/core@0.17.0

## 0.16.0

### Patch Changes

- @loadmap/core@0.16.0
  - @loadmap/react@0.16.0

## 0.15.0

### Patch Changes

- 1405fc9: A diagram the reader pans and zooms. `<Loadmap zoom>` (and `useLoadmap`, `<LoadmapSource>`) puts the zoom buttons on the board (− · the zoom · + · Fit): a drag pans, with a hand to hold it by, and a press that hardly moves is still a click on a box; a pinch zooms about its middle; the keys + − 0 and the arrows work while the board or a box has the focus, and a box the keyboard reaches outside the view comes into it. The wheel zooms about the pointer with Ctrl or ⌘ held (a trackpad's pinch too), so a page that scrolls keeps its wheel, and one finger scrolls the page until the reader zooms in. The zoom goes from 10 % to 400 % of one pixel a scene unit, a large diagram down to half its fit, and a diagram can never be dragged out of sight. `<Diagram canvas>` makes the board fill its container, as a canvas the wheel alone zooms, with no Full screen button; `canvas={{ left: 420, right: 340 }}` names the pixels the page floats over it, and Fit frames the whole diagram in what they leave. Play starts from the reader's view and flies out to the whole diagram; a drag while the story plays stops it where it is, and it ends fitted. With reduced motion the buttons and the keys jump. The code that pans and zooms loads with the first board that does: a page without `zoom` loads nothing more. Pictures, posters, GIFs and videos show what the camera frames, never the reader's view, as before. Full screen's compact panels and a box's detail now load when the reader first asks for them, so a `<Loadmap>` page loads less than before. The editor's diagram pans and zooms.
- Updated dependencies [1405fc9]
  - @loadmap/react@0.15.0
  - @loadmap/core@0.15.0

## 0.14.0

### Patch Changes

- Updated dependencies [7886094]
  - @loadmap/react@0.14.0
  - @loadmap/core@0.14.0

## 0.13.0

### Patch Changes

- 348cd39: A recording drew the same frame two ways on Linux Chromium once in a while: hinted text at a fractional scale (the
  camera flying in) came out heavier or lighter depending on what the browser had drawn before. The board's copy now
  draws its text unhinted (`text-rendering="geometricPrecision"`), so the same options give the same file again.
- Updated dependencies [2d8c547]
  - @loadmap/react@0.13.0
  - @loadmap/core@0.13.0

## 0.12.0

### Patch Changes

- Updated dependencies [497f671]
  - @loadmap/core@0.12.0
  - @loadmap/react@0.12.0

## 0.11.0

### Patch Changes

- Updated dependencies [6561c3d]
- Updated dependencies [6561c3d]
  - @loadmap/react@0.11.0
  - @loadmap/core@0.11.0

## 0.10.0

### Patch Changes

- 4e60946: The diagram's tag says where the limit is, not its rank: "LIMIT · 18×", the multiple at which that component reaches the target (the pessimistic edge of a ± range, the headline's number), and the next two in line wear quiet badges ("2nd · 20×", "3rd · 35×") when they reach it within the load's range. When the limit passes to another component, its old ring fades (its tag already the old box's badge) and the new one comes in, on the engine's clock: never two tags, never two rings at once. A story step that does it adds a shot to the new limit (1.8 s, counted in `playStory()`'s length) and its title says so: "API gateway fixed: the worker pool is next, at 10×", or "The push broker overtakes the position consumer: the limit is 18× now". A component drawn as several boxes is tagged once, and a box that leaves wears nothing. The headline, the scenarios table and the poster say "limited by"; the box detail says "limit", "2nd" or "3rd" as its box does, and the limits list tags its first row "limit". Reduced motion cuts the handover.
- Updated dependencies [4e60946]
  - @loadmap/react@0.10.0
  - @loadmap/core@0.10.0

## 0.9.0

### Minor Changes

- 7c5d7b3: Play tells the story on the diagram: the whole diagram first, then for each step a close-up on what it changes (the box
  it points at and any box it reshapes, several framed together), the change, and the whole diagram again for the step's
  `seconds`, with a short title on the board. A step's new `title` (`StoryStepDef.title`, `title:` in `.loadmap`) names
  it there; without one the title says what changes ("Users 1× → 20×"). The camera runs on the engine's clock and moves
  the view, never the board; with reduced motion it cuts. The component that runs out first wears a ring and a tag that
  breathe while the story plays and once it is past the target.

  `ref.playStory()` plays it on the engine's clock (`step()` advances it); `recordVideo({ story: true })` and
  `loadmap record --story` record it that way, from the defaults, the same options giving the same file. The controller
  gains `lm.cue`. A render React makes of older values no longer hands the engine their numbers.

### Patch Changes

- Updated dependencies [7c5d7b3]
  - @loadmap/core@0.9.0
  - @loadmap/react@0.9.0

## 0.8.0

### Patch Changes

- Updated dependencies [25a0575]
- Updated dependencies [68bc952]
- Updated dependencies [0fb1d62]
  - @loadmap/react@0.8.0
  - @loadmap/core@0.8.0

## 0.7.0

### Patch Changes

- Updated dependencies [414f759]
  - @loadmap/react@0.7.0
  - @loadmap/core@0.7.0

## 0.6.0

### Patch Changes

- Updated dependencies [9fe4c1a]
  - @loadmap/core@0.6.0
  - @loadmap/react@0.6.0

## 0.5.0

### Patch Changes

- 9280b78: The diagram moves to a new structure instead of swapping it: when a scenario, a story step or a control adds pods,
  brokers or partitions, the boxes that stay move and resize to their new places with their edges, what goes fades out,
  and what is new fades in, its edges drawing in last. `<Loadmap transition={0.8}>` sets how many seconds it takes (0
  cuts), and `transition: 0.8` in a `.loadmap` does the same in the editor, the docs and `loadmap record`; with reduced
  motion it always cuts, and so does a board paused with nothing stepping it. The load never moves the diagram, as
  before. The move runs on the engine's clock, so a recording shows it and stays the same file, byte for byte;
  `handle.ready()` waits for each of its frames to be drawn, `board().scene` is the frame drawn, and `reset()` ends a
  move. A `Scene`'s parts carry `fade` (and a new edge `draw`) only while it moves.
- Updated dependencies [c1651c6]
- Updated dependencies [9280b78]
  - @loadmap/react@0.5.0
  - @loadmap/core@0.5.0

## 0.4.0

### Patch Changes

- Updated dependencies [bca623f]
  - @loadmap/react@0.4.0
  - @loadmap/core@0.4.0

## 0.3.1

### Patch Changes

- Updated dependencies [60b542e]
  - @loadmap/react@0.3.1
  - @loadmap/core@0.3.1

## 0.3.0

### Minor Changes

- 294378d: Light editing for readers: `<LoadmapEditor layout="reader">` shows the diagram with an inspector (a box's label,
  capacity and parameters; the model's load, growth and flows), each change a small edit of the text, and a shared link
  opens that way on the docs site. `format()` and `loadmap fmt` (`--check` for CI) lay a definition out the one way.
  `<Loadmap onNodeClick selected>`; in the editor a click on a box selects its lines, and **Format** (Shift+Alt+F).

### Patch Changes

- Updated dependencies [294378d]
  - @loadmap/core@0.3.0
  - @loadmap/react@0.3.0

## 0.2.0

### Minor Changes

- 2a8118b: Building blocks: a cache stage (hits answered and sent back), an autoscaled workers pool (min, max, target; a pods
  meter), a rate limiter (`limit` with a `configured` capacity) and retries that settle past capacity (`retry` with a
  budget). `at.<stage>.<flow>` reads what reaches a stage, a component without a demand takes it, and four new
  templates show each block.

### Patch Changes

- Updated dependencies [2a8118b]
  - @loadmap/core@0.2.0
  - @loadmap/react@0.2.0

## 0.1.1

### Patch Changes

- Published from GitHub Actions with npm trusted publishing: every package now carries a provenance statement that ties
  it to its commit and workflow.
- Updated dependencies
  - @loadmap/core@0.1.1
  - @loadmap/react@0.1.1
