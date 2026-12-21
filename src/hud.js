// Heads-up display: gold counter and training buttons.

import { UNIT_TYPES } from './units.js?v=2';

export class Hud {
  constructor(onTrain) {
    this.goldEl = document.getElementById('gold');
    this.buttons = {};
    for (const btn of document.querySelectorAll('#buttons button[data-unit]')) {
      const key = btn.dataset.unit;
      this.buttons[key] = btn;
      btn.addEventListener('click', () => onTrain(key));
    }
  }

  update(gold) {
    this.goldEl.textContent = `Gold: ${Math.floor(gold)}`;
    for (const [key, btn] of Object.entries(this.buttons)) {
      btn.disabled = gold < UNIT_TYPES[key].cost;
    }
  }
}
