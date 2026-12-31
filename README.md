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

## Features

### Dartboard (`layout: board`)
- Interactive SVG dartboard with single, double, triple, outer bull (25), bullseye (50) and miss buttons, plus 3-dart average tracking.

### Cricket (`layout: cricket`)
- Marks (`/` / `X` / `⊗`) and points across `20–15` and `Bull`.

### Leaderboard (`layout: leaderboard`)
- Household wins and 3-dart averages.

### Mini card (`custom:darts-mini-card`)
- Compact 90 px illustrated banner stopping on the ground bar, with a top-right detail button (`mdi:arrow-expand` / `mdi:arrow-collapse`).

## Prerequisites

- Home Assistant `2024.8.0` or newer.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

<a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-darts-card&category=plugin"><img src="https://my.home-assistant.io/badges/hacs_repository.svg" alt="Open in Marketplace"></a>

Then click **Install** and restart Home Assistant.

Or manually:
1. Open **Settings → Marketplace** in Home Assistant.
2. Open the top-right menu → **Custom repositories**.
3. Add `https://github.com/juju35/ha-darts-card` as **Dashboard** (`plugin`).
4. Search for **Darts Card**, click **Install** and restart Home Assistant.

### Manual

1. Download `darts-card.js` (and `darts-card.i18n.*.js` for non-English languages) from the [latest release](https://github.com/juju35/ha-darts-card/releases).
2. Copy the files into `/config/www/community/ha-darts-card/`.
3. Add `/local/community/ha-darts-card/darts-card.js` as a **JavaScript Module** resource in **Settings → Dashboards → Resources**.
<!-- ha-marketplace:exclude-end -->

## Configuration

### Visual editor

Both `custom:darts-card` and `custom:darts-mini-card` include a full visual editor. Lists (`players`, `leaderboard`) are configured in YAML only.

### YAML example

```yaml
type: custom:darts-card
layout: board
mode: "501"
players:
  - Alex
  - Sam
```

### Options

| Option | Type | Default | Editor | Description |
|---|---|---|---|---|
| `title` | string | Auto | both | Custom header title |
| `layout` | string | `board` | both | Card layout: `board`, `cricket` or `leaderboard` |
| `mode` | string | `501` | both | Game mode: `301`, `501` or `cricket` |
| `illustration` | boolean | `true` | both | Show the 90 px illustrated header |
| `illustration_theme` | string | `auto` | both | `auto` (follows HA theme), `day` or `night` |
| `zoom` | boolean | `true` | mini | Show the detail button on `custom:darts-mini-card` |
| `players` | list | `["Alex", "Sam"]` | YAML only | Player names |
| `leaderboard` | list | — | YAML only | Initial leaderboard entries |

## Screenshots

| Light | Dark |
|---|---|
| <img src="screenshots/board.png" alt="Board layout (light)" width="380"> | <img src="screenshots/board-dark.png" alt="Board layout (dark)" width="380"> |
| <img src="screenshots/cricket.png" alt="Cricket layout (light)" width="380"> | <img src="screenshots/cricket-dark.png" alt="Cricket layout (dark)" width="380"> |
| <img src="screenshots/leaderboard.png" alt="Leaderboard layout (light)" width="380"> | <img src="screenshots/leaderboard-dark.png" alt="Leaderboard layout (dark)" width="380"> |
| <img src="screenshots/mini.png" alt="Mini card (light)" width="380"> | <img src="screenshots/mini-dark.png" alt="Mini card (dark)" width="380"> |

## How it works

Tap any ring on the interactive SVG dartboard to record each dart, rotate turns every 3 darts, compute 3-dart averages and track leg wins.

## Development

```bash
npm install
npm run check
npm test
```

### Releasing

1. Update the version in `package.json`, run `npm install` and add `## X.Y.Z - YYYY-MM-DD` to `CHANGELOG.md`.
2. Merge the bump PR into `main` and run **Release** manually.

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

## License

[MIT](https://github.com/juju35/ha-darts-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
