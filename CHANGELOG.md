# Changelog

## 1.1.1 - 2027-01-02

### Fixes
- A damaged match kept in the browser is no longer resumed: a bust could not give the score back

## 1.1.0 - 2027-01-01

### Features
- **The header moves**: a dart just thrown flies to the board of the header and quivers, once.
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for the full card and the mini card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

## 1.0.0 - 2026-12-31

### Features
- **Darts card (`custom:darts-card`)** with three layouts: dartboard (`board`), cricket (`cricket`), leaderboard (`leaderboard`).
- **Darts Mini card (`custom:darts-mini-card`)**: the illustrated header alone, and a button that unfolds the full card; a click anywhere else folds it back.
- **The match survives a reload**: it is kept in the browser of the screen it is played on.
- **A bust gives the score back** and hands the turn over.
- **Wins counted by themselves** in counters of Home Assistant.
- **A dart taken back** with the Undo button, and the board played with the keyboard.
- **Visual editor** for both cards, light and dark themes, 22 languages.
- **A header that follows the match**: the scores in chalk on the cabinet, the former ones crossed out, and the darts of the turn where they landed.
