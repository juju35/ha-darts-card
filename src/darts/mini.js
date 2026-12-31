import { DartsCard } from "./card.js";

export class DartsMiniCard extends DartsCard {
  mini = true;

  static getConfigElement() {
    const editor = DartsCard.getConfigElement();
    editor.mini = true;
    return editor;
  }

  getGridOptions() {
    return this.open ? { columns: 12, min_columns: 6 } : { columns: 6, min_columns: 6 };
  }
}
