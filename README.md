# ha-darts-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-darts-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-darts-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-darts-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-darts-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-darts-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-darts-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-darts-card)](https://github.com/juju35/ha-darts-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-darts-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-darts-card/main/images/icon.svg" alt="Darts Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-darts-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

Lovelace card to score 301, 501 or Cricket on a dartboard and keep a household leaderboard.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-darts-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| Darts | `custom:darts-card` | The illustrated header, then one of three layouts: `board`, `cricket`, `leaderboard` |
| Darts Mini | `custom:darts-mini-card` | The header alone; a button unfolds the full card |

## Features

- **The match survives a reload**: it is kept in the browser of the screen it is played on
- **A bust gives the score back** and hands the turn over
- **Wins counted by themselves** in counters of Home Assistant
- **A dart taken back** with the Undo button, up to the last 12
- **Played with the keyboard** too: the arrows aim, Enter throws
- Visual editor for both cards
- Light and dark themes
- 22 languages, those of Home Assistant; English is used for the others
- **A header that follows the match**: the scores in chalk on the cabinet, the former ones crossed out, and the darts of the turn where they landed
- No external dependency: the scenes and the icons are drawn in SVG

### Darts

- **Dartboard (`board`)**: 301, 501 or Cricket, scored by tapping the board: singles, doubles, trebles and bull.
- **Cricket (`cricket`)**: The marks of each player from 20 to 15 and bull, above the board.
- **Leaderboard (`leaderboard`)**: Wins and averages of the household.

### Darts Mini

- The same header, alone, 90 px high
- A detail button that unfolds the full card, and folds it back, as does a click anywhere else

## Supported integrations

| Integration | What the cards read |
|---|---|
| [Counter](https://www.home-assistant.io/integrations/counter/) | Wins of a player, raised by one at the end of a leg |

## Prerequisites

- Home Assistant 2024.8.0 or newer.
- Nothing else is required. A counter per player is needed only to keep the wins.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

<a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-darts-card&category=plugin"><img src="https://my.home-assistant.io/badges/hacs_repository.svg" alt="Open in Marketplace"></a>

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-darts-card` — Category: **Dashboard** (Lovelace)
3. Open **Darts Card** and click **Install**
4. Restart Home Assistant

### Manual

1. Download `darts-card.js` (and `darts-card.i18n.*.js` for non-English languages) from the [latest release](https://github.com/juju35/ha-darts-card/releases).
2. Copy the files into `/config/www/community/ha-darts-card/`.
3. Add `/local/community/ha-darts-card/darts-card.js` as a **JavaScript Module** resource in **Settings → Dashboards → Resources**.
<!-- ha-marketplace:exclude-end -->

## Configuration

### Visual editor

Both cards have a visual editor. The options marked **YAML only** below are written in the code editor.

### Minimal

```yaml
type: custom:darts-card
```

### Full example

```yaml
type: custom:darts-card
layout: board
mode: "501"
players:
  - Alex
  - Sam
leaderboard:
  - name: Alex
    wins_entity: counter.darts_alex
    avg: 54.2
  - name: Sam
    wins_entity: counter.darts_sam
    avg: 47.8
```

### Options reference

| Option | Card | Default | Description |
|---|---|---|---|
| `title` | both | `Darts` | Title of the card |
| `layout` | both | `board` | `board`, `cricket` or `leaderboard` |
| `mode` | both | `501` | `301`, `501` or `cricket`; always `cricket` with the `cricket` layout |
| `players` | both | `Alex`, `Sam` | **YAML only.** Names of the players |
| `leaderboard` | both | the match under way | **YAML only.** The leaderboard (see below) |
| `illustration` | both | `true` | The illustrated header; `false` for a classic header with a round icon |
| `animations` | both | `true` | A dart just thrown flies to the board of the header and quivers, once. `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `illustration_theme` | both | `auto` | `auto` (night with a dark theme, day with a light theme), `day` or `night` |
| `zoom` | mini | `true` | Detail button at the top right: unfolds the full card and back (`false` removes it) |

### Keys of a player (`leaderboard`)

| Key | Default | Description |
|---|---|---|
| `name` | — | Name, the same as in `players` for the wins to be counted |
| `wins_entity` | — | The counter of the wins |
| `wins` | — | Wins written by hand, without a counter |
| `avg` | — | Three-dart average, written by hand |

## Screenshots

### Animations

A dart just thrown flies to the board, once:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-darts-card/main/screenshots/dart.gif" alt="a dart just thrown flies to the board, once, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-darts-card/main/screenshots/dart-dark.gif" alt="a dart just thrown flies to the board, once, dark" width="380"> |

### Darts

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-darts-card/main/screenshots/board.png" alt="Darts, dartboard, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-darts-card/main/screenshots/board-dark.png" alt="Darts, dartboard, dark" width="380"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-darts-card/main/screenshots/cricket.png" alt="Darts, cricket, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-darts-card/main/screenshots/cricket-dark.png" alt="Darts, cricket, dark" width="380"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-darts-card/main/screenshots/leaderboard.png" alt="Darts, leaderboard, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-darts-card/main/screenshots/leaderboard-dark.png" alt="Darts, leaderboard, dark" width="380"> |

### Darts Mini

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-darts-card/main/screenshots/mini.png" alt="Darts Mini, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-darts-card/main/screenshots/mini-dark.png" alt="Darts Mini, dark" width="380"> |

## How it works

A leg of 301 or 501 ends on exactly 0, with any dart (no double needed). In Cricket, a number is closed after three marks and scores as long as another player has not closed it. The match is kept per screen and per configuration: two cards with the same players follow the same match, two tablets play two matches.

The card is redrawn only when something it shows has changed: the other updates of Home Assistant cost nothing, and the page never scrolls by itself.

## Development

```bash
npm ci
npm run build
npm run check
npm test
```

The screenshots are rendered by the **Screenshots** workflow (`npm run screenshots`): do not commit them by hand.

### Releasing

1. Bump `version` in `package.json` and run `npm install` for `package-lock.json`
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-darts-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`)

## Translations

The card follows Home Assistant's language across 22 languages:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Serbian (Cyrillic) | `sr` |
| Serbian (Latin) | `sr-Latn` |
| Romanian | `ro` |
| Danish | `da` |
| Swedish | `sv` |
| Bulgarian | `bg` |
| Russian | `ru` |
| Ukrainian | `uk` |
| Hungarian | `hu` |
| Slovak | `sk` |
| Czech | `cs` |
| Slovenian | `sl` |
| Latvian | `lv` |
| Greek | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-darts-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
