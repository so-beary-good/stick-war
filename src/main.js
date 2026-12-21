// Game entry point: canvas setup, main loop, wiring.

import { Battlefield } from './battlefield.js';
import { Hud } from './hud.js';
import { UNIT_TYPES } from './units.js';
import { Sounds } from './audio.js';
import { DIFFICULTIES } from './difficulty.js';
import { QuestionStore } from './questions.js';
import { QuestionEditor } from './question-editor.js';
import { QuestionOverlay } from './question-overlay.js';

const QUESTION_REWARD = 40;
const QUESTION_INTERVAL = 20; // seconds between questions

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const startEl = document.getElementById('start');
const gameoverEl = document.getElementById('gameover');
const resultEl = document.getElementById('result');

let battlefield = null;
let currentDifficulty = 'easy';
let lastTime = 0;
let prevUnitCount = 0;
let questionTimer = QUESTION_INTERVAL;
let questionActive = false;

function reset(difficultyKey) {
  currentDifficulty = difficultyKey;
  battlefield = new Battlefield(canvas.width, canvas.height, DIFFICULTIES[difficultyKey]);
  gameoverEl.classList.add('hidden');
  startEl.classList.add('hidden');
  prevUnitCount = 0;
  questionTimer = QUESTION_INTERVAL;
  questionActive = false;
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
  startEl.classList.remove('hidden');
});

document.getElementById('edit-questions').addEventListener('click', () => {
  startEl.classList.add('hidden');
  editor.open();
});

const questionOverlay = new QuestionOverlay(QUESTION_REWARD, (correct) => {
  questionActive = false;
  questionTimer = QUESTION_INTERVAL;
  if (correct && battlefield) {
    battlefield.gold += QUESTION_REWARD;
    Sounds.coin();
  } else {
    Sounds.wrong();
  }
});

const hud = new Hud((unitKey) => {
  if (!battlefield) return;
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

function maybeAskQuestion(dt) {
  if (questionActive || battlefield.gameOver) return;
  questionTimer -= dt;
  if (questionTimer > 0) return;
  const questions = QuestionStore.load();
  if (questions.length === 0) {
    questionTimer = QUESTION_INTERVAL;
    return;
  }
  questionActive = true;
  questionOverlay.ask(QuestionStore.random(questions));
}

function loop(time) {
  const dt = Math.min((time - lastTime) / 1000, 0.05);
  lastTime = time;

  if (battlefield) {
    if (!questionActive) {
      maybeAskQuestion(dt);
    }
    if (!questionActive) {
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
