# Oracle: the React original against the port

Written by `bun run oracle`. Both sides run in Chromium 156.0.8078.4, each in its own page, and are compared after mount and after every step.

Result: **PASS**

| Measure | Count |
| --- | --- |
| Scenarios hand-written | 49 |
| Scenarios generated (sequences run, shrinking included) | 120 |
| Steps compared | 798 |
| Mismatches | 0 |

## What is compared

Tags, every attribute (`role`, `aria-*`, `data-*` and the rest), text, the value and checked state of form controls, which element has focus, every callback with its arguments in order, the return value of every command, and uncaught errors.

- `class`: compared
- `style`: compared
- Generated ids are numbered by first appearance when they match: `ts-chart-[a-zA-Z0-9_-]*r[0-9a-z]+(?=[-"\s)#]|$)`

### Not compared

| What | Reason | Set by |
| --- | --- | --- |
| elements matching `head, script, style, link, template, noscript` | not rendered content | the kit |

## Hand-written scenarios

| Scenario | Subject | Clock | Steps | Steps compared | Result |
| --- | --- | --- | --- | --- | --- |
| spark first render with 1 row(s) | `chart` | real | 0 | 0 | equal |
| spark first render with 2 row(s) | `chart` | real | 0 | 0 | equal |
| spark first render with 5 row(s) | `chart` | real | 0 | 0 | equal |
| spark first render with 12 row(s) | `chart` | real | 0 | 0 | equal |
| spark first render with 100 row(s) | `chart` | real | 0 | 0 | equal |
| bar first render with 1 row(s) | `chart` | real | 0 | 0 | equal |
| bar first render with 2 row(s) | `chart` | real | 0 | 0 | equal |
| bar first render with 5 row(s) | `chart` | real | 0 | 0 | equal |
| bar first render with 12 row(s) | `chart` | real | 0 | 0 | equal |
| bar first render with 100 row(s) | `chart` | real | 0 | 0 | equal |
| line first render with 1 row(s) | `chart` | real | 0 | 0 | equal |
| line first render with 2 row(s) | `chart` | real | 0 | 0 | equal |
| line first render with 5 row(s) | `chart` | real | 0 | 0 | equal |
| line first render with 12 row(s) | `chart` | real | 0 | 0 | equal |
| line first render with 100 row(s) | `chart` | real | 0 | 0 | equal |
| area first render with 1 row(s) | `chart` | real | 0 | 0 | equal |
| area first render with 2 row(s) | `chart` | real | 0 | 0 | equal |
| area first render with 5 row(s) | `chart` | real | 0 | 0 | equal |
| area first render with 12 row(s) | `chart` | real | 0 | 0 | equal |
| area first render with 100 row(s) | `chart` | real | 0 | 0 | equal |
| spark pointer moves across the plot | `chart` | real | 10 | 10 | equal |
| bar pointer moves across the plot | `chart` | real | 10 | 10 | equal |
| line pointer moves across the plot | `chart` | real | 10 | 10 | equal |
| area pointer moves across the plot | `chart` | real | 10 | 10 | equal |
| spark keyboard navigation | `chart` | real | 11 | 11 | equal |
| bar keyboard navigation | `chart` | real | 11 | 11 | equal |
| line keyboard navigation | `chart` | real | 11 | 11 | equal |
| area keyboard navigation | `chart` | real | 11 | 11 | equal |
| spark click selects and clears | `chart` | real | 7 | 7 | equal |
| bar click selects and clears | `chart` | real | 7 | 7 | equal |
| line click selects and clears | `chart` | real | 7 | 7 | equal |
| area click selects and clears | `chart` | real | 7 | 7 | equal |
| spark data changes | `chart` | real | 6 | 6 | equal |
| bar data changes | `chart` | real | 6 | 6 | equal |
| line data changes | `chart` | real | 6 | 6 | equal |
| area data changes | `chart` | real | 6 | 6 | equal |
| spark height and width changes | `chart` | real | 6 | 6 | equal |
| bar height and width changes | `chart` | real | 6 | 6 | equal |
| line height and width changes | `chart` | real | 6 | 6 | equal |
| area height and width changes | `chart` | real | 6 | 6 | equal |
| kind switches keep the chart element | `chart` | real | 4 | 4 | equal |
| data change while the pointer rests on the plot | `chart` | real | 5 | 5 | equal |
| a parent render with every chart prop stable re-lays-out after a font change | `chart` | real | 5 | 5 | equal |
| a caller's class at the mount, changed and taken away | `chart` | real | 4 | 4 | equal |
| a caller's style with bare numbers, vendor names and custom properties, changed and taken away | `chart` | real | 2 | 2 | equal |
| description, tab index and id prefix given, changed and taken away | `chart` | real | 4 | 4 | equal |
| aspect ratio and initial width in place of a height | `chart` | real | 4 | 4 | equal |
| viewport resize with a fluid frame | `chart` | real | 4 | 4 | equal |
| bar chart fluid frame at a narrow width | `chart` | real | 2 | 2 | equal |

## Generated scenarios

Sequences are drawn with fast-check from the steps the repository lists. A failing sequence is shrunk to the shortest one that still differs.

| Scenario | Subject | Clock | Seed | Sequences asked | Sequences run | Longest | Steps compared | Shrinks | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| generated sequences on a spark chart | `chart` | real | 20261208 | 30 | 30 | 9 | 151 | 0 | equal |
| generated sequences on a bar chart | `chart` | real | 20261208 | 30 | 30 | 9 | 151 | 0 | equal |
| generated sequences on a line chart | `chart` | real | 20261208 | 30 | 30 | 9 | 151 | 0 | equal |
| generated sequences on a area chart | `chart` | real | 20261208 | 30 | 30 | 9 | 151 | 0 | equal |
