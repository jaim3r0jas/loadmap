# @loadmap/providers

## 0.48.1

### Patch Changes

- Updated dependencies [544fb46]
  - @loadmap/core@0.48.1

## 0.48.0

### Patch Changes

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
- Updated dependencies [4f3a2e4]
- Updated dependencies [c0ac379]
  - @loadmap/core@0.47.0

## 0.46.0

### Patch Changes

- Updated dependencies [b547540]
- Updated dependencies [37f77bd]
- Updated dependencies [00a1e85]
- Updated dependencies [f89851d]
- Updated dependencies [a993b1b]
- Updated dependencies [9222ee2]
- Updated dependencies [66323a1]
- Updated dependencies [56e90eb]
- Updated dependencies [a4b725f]
- Updated dependencies [0aef603]
- Updated dependencies [3f8470d]
  - @loadmap/core@0.46.0

## 0.45.0

### Patch Changes

- @loadmap/core@0.45.0

## 0.44.0

### Patch Changes

- @loadmap/core@0.44.0

## 0.43.0

### Minor Changes

- 2fb0cda: An assistant can look in the reader's metrics before it writes a metric: `prometheusExplorer`, `explorersFromEnv` and
  `runExplore` in `@loadmap/providers` answer `search`, `labels` and `try`, read only and capped. `loadmap explore`
  runs one look; `loadmap ask --explore` runs the looks the model asks for and sends back what they read. The
  assistant's protocol has an `explore` block, and `contextText` says which stores the page can read.

  Docs: /live-data/#with-your-own-prometheus-or-grafana

### Patch Changes

- @loadmap/core@0.43.0

## 0.42.1

### Patch Changes

- @loadmap/core@0.42.1

## 0.42.0

### Patch Changes

- @loadmap/core@0.42.0

## 0.41.0

### Patch Changes

- @loadmap/core@0.41.0

## 0.40.0

### Patch Changes

- @loadmap/core@0.40.0

## 0.39.0

### Patch Changes

- @loadmap/core@0.39.0

## 0.38.1

### Patch Changes

- @loadmap/core@0.38.1

## 0.38.0

### Patch Changes

- Updated dependencies [7bd53ff]
  - @loadmap/core@0.38.0

## 0.37.0

### Patch Changes

- Updated dependencies [10197af]
  - @loadmap/core@0.37.0

## 0.36.0

### Patch Changes

- @loadmap/core@0.36.0

## 0.35.0

### Patch Changes

- @loadmap/core@0.35.0

## 0.34.0

### Patch Changes

- @loadmap/core@0.34.0

## 0.33.0

### Minor Changes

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

### Patch Changes

- Updated dependencies [189d8db]
- Updated dependencies [9065003]
- Updated dependencies [91c3aad]
- Updated dependencies [8b8bfca]
- Updated dependencies [bb279a9]
  - @loadmap/core@0.33.0

## 0.32.0

### Patch Changes

- Updated dependencies [f2c3fd3]
- Updated dependencies [c302028]
- Updated dependencies [9cc0ccd]
- Updated dependencies [53b93be]
- Updated dependencies [7f55166]
- Updated dependencies [55c4e7f]
  - @loadmap/core@0.32.0

## 0.31.0

### Minor Changes

- 9cf2028: A metric can read from Elasticsearch or OpenSearch: `elasticsearch { index: "auth-*"; query: '{"term": {"service":
  "{{ args.service }}"}}'; agg: rate }` reads an index as a date histogram at the step, documents per second (`rate`,
  the default) or per step (`count`), or the `avg`, `sum`, `min` or `max` of a `field`; `time` names the time field.
  A measure's argument goes into the query JSON escaped. The checker refuses a field aggregation without a field, a
  count with one, a query that is not JSON and an index that is not a name or a pattern. `elasticsearch()` in
  `@loadmap/providers` sends the search; a window where nothing matches is missing, not zero. `loadmap pull` takes
  `LOADMAP_ELASTICSEARCH_URL` with `LOADMAP_ELASTICSEARCH_API_KEY` (or a user and password). Both providers move a user
  and password written in the address into the header.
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

### Patch Changes

- Updated dependencies [11b78ee]
- Updated dependencies [0ab6855]
- Updated dependencies [717b95e]
- Updated dependencies [de327ef]
- Updated dependencies [b9b71c3]
- Updated dependencies [0097fc9]
- Updated dependencies [ed5d6d2]
  - @loadmap/core@0.31.0
