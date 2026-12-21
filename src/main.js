// Game entry point: canvas setup, main loop, wiring.

import { Battlefield } from './battlefield.js?v=2';
import { Hud } from './hud.js?v=2';
import { UNIT_TYPES } from './units.js?v=2';
import { Sounds } from './audio.js?v=2';
import { DIFFICULTIES } from './difficulty.js?v=2';
import { QuestionStore } from './questions.js?v=2';
import { QuestionEditor } from './question-editor.js?v=2';
import { QuestionOverlay } from './question-overlay.js?v=2';

const QUESTION_REWARD = 40;

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const startEl = document.getElementById('start');
const gameoverEl = document.getElementById('gameover');
const resultEl = document.getElementById('result');

let battlefield = null;
let currentDifficulty = 'easy';
let lastTime = 0;
let prevUnitCount = 0;
let questionActive = false;
let editorOpen = false;

function isPaused() {
  return questionActive || editorOpen;
}

function reset(difficultyKey) {
  currentDifficulty = difficultyKey;
  battlefield = new Battlefield(canvas.width, canvas.height, DIFFICULTIES[difficultyKey]);
  gameoverEl.classList.add('hidden');
  startEl.classList.add('hidden');
  prevUnitCount = 0;
  questionActive = false;
  editorOpen = false;
}

for (const btn of document.querySelectorAll('[data-difficulty]')) {
  btn.addEventListener('click', () => reset(btn.dataset.difficulty));
}

document.getElementById('restart').addEventListener('click', () => reset(currentDifficulty));
document.getElementById('change-difficulty').addEventListener('click', () => {
  battlefield = null;
  gameoverEl.classList.add('hidden');
  startEl.classList.remove('hidden');
});

const editor = new QuestionEditor(() => {
  editor.close();
  editorOpen = false;
  if (!battlefield) {
    startEl.classList.remove('hidden');
  }
});

function openEditor() {
  editorOpen = true;
  editor.open();
}

document.getElementById('edit-questions').addEventListener('click', () => {
  startEl.classList.add('hidden');
  openEditor();
});

// HUD buttons: ask a saved question on demand, or add a new one.
// No random popups — everything is player-triggered.
document.getElementById('ask-question').addEventListener('click', () => {
  if (!battlefield || battlefield.gameOver || isPaused()) return;
  const questions = QuestionStore.load();
  if (questions.length === 0) {
    openEditor();
    return;
  }
  questionActive = true;
  questionOverlay.ask(QuestionStore.random(questions));
});

document.getElementById('add-question').addEventListener('click', () => {
  if (!battlefield || battlefield.gameOver || isPaused()) return;
  openEditor();
});

const questionOverlay = new QuestionOverlay(QUESTION_REWARD, {
  onAnswer: (correct) => {
    if (correct && battlefield) {
      battlefield.gold += QUESTION_REWARD;
      Sounds.coin();
    } else {
      Sounds.wrong();
    }
  },
  onExit: () => {
    questionActive = false;
  },
});

const hud = new Hud((unitKey) => {
  if (!battlefield || isPaused()) return;
  const type = UNIT_TYPES[unitKey];
  if (battlefield.trainPlayerUnit(type)) {
    Sounds.train();
  }
});

function checkSounds() {
  // Play death sound when a unit dies
  const deadCount = battlefield.units.filter(u => u.state === 'dead').length;
  if (deadCount > prevUnitCount) {
    Sounds.death();
  }
  prevUnitCount = deadCount;
}

function loop(time) {
  const dt = Math.min((time - lastTime) / 1000, 0.05);
  lastTime = time;

  if (battlefield) {
    if (!isPaused()) {
      battlefield.update(dt);
      checkSounds();
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    battlefield.draw(ctx);
    hud.update(battlefield.gold);

    if (battlefield.gameOver && gameoverEl.classList.contains('hidden')) {
      const won = battlefield.winner === 'player';
      resultEl.textContent = won ? 'Victory!' : 'Defeated!';
      gameoverEl.classList.remove('hidden');
      if (won) Sounds.victory();
      else Sounds.defeat();
    }
  }

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
