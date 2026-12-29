# @johnnywu/pi-stats-ext

`@johnnywu/pi-stats-ext` is independently maintained by [jwu](https://github.com/jwu), based on [Irfan Sofyana’s pi-stats-ext](https://github.com/irfansofyana/pi-stats-ext). See the [release guide](docs/releasing.md).

[![npm](https://img.shields.io/npm/v/@johnnywu/pi-stats-ext?color=blue)](https://www.npmjs.com/package/@johnnywu/pi-stats-ext)

Local-first Pi coding-agent usage dashboard.

![pi-stats overview](docs/img/pi-stats-overview.png)

![pi-stats models](docs/img/pi-stats-dashboard.png)

## Dashboard

`/pi-stats` opens a dense Ops-console TUI over local session history:

- global date ranges: default `30d`, plus `today`, `7d`, `90d`, `all`, or `YYYY-MM-DD..YYYY-MM-DD`
- multi-view layout: Overview, Models, Projects, Sessions
- responsive, Pi-theme-aware summary cards for fresh tokens, cost, cache leverage, and cost per million fresh tokens
- previous-period comparisons that expose changes in spend, usage, cache leverage, and efficiency
- decision signals for cost shifts, cache regressions, stable usage, and model concentration
- responsive Activity panel with a calendar heatmap, collision-free month labels, active-day cadence, peak/average usage, streaks, busiest weekday, and a fresh-token trend
- keyboard-driven model efficiency table with usage share, cost, cache leverage, and cost per million fresh tokens
- model inspector with provider, reach, efficiency baseline, and a practical routing recommendation
- bordered tables for projects and sessions by cost/tokens
- keyboard controls: `1` today, `2` 7d, `3` 30d, `4` 90d, `5` all, `d` custom date input, `o`/`m`/`p`/`s` views, tab cycles views, left/right cycles range, up/down or `j`/`k` selects a model, enter inspects it, `q`/`esc` closes
- incremental JSON cache at `~/.pi/agent/pi-stats/cache-jwu-v3.json`

## Usage accounting

The first scan rebuilds the dashboard’s cache from local JSONL files. The upstream cache stays intact. Totals include assistant replies, billed tool results, compactions, branch summaries and standalone usage records. Message counts include assistant replies only. When Pi omits a model or provider, the dashboard shows `unknown`.

For `pi-subagents` records tagged with `session:<id>`, the original child request takes priority over its parent copy. Matching uses model, provider, token counts, cost and occurrence within the session. Missing requests fall back to parent records. Copies with only a `call:<id>` can be matched to other copies, but cannot be reliably linked to a child file without a session ID.

## Installation

### npm

```bash
# If the original is installed, remove it first. Both register /pi-stats.
pi remove npm:pi-stats-ext
pi install npm:@johnnywu/pi-stats-ext
```

Then reload Pi and run:

```text
/pi-stats
```

### Local development install

```bash
npm ci
pi --no-extensions -e ./src/index.ts
# then reload pi and run:
/pi-stats
```

## Develop

```bash
npm test
npm run build
```
