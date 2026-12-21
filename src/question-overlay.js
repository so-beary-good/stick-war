// In-game question overlay. The battle is paused by main.js while this
// is active. After answering, the player can ask another question
// ("Next question") or return to the game ("Back to game").
// Answer options are shuffled every time so the correct answer is not
// always in the same position.

import { QuestionStore } from './questions.js?v=2';

export class QuestionOverlay {
  constructor(reward, { onAnswer, onExit }) {
    this.reward = reward;
    this.onAnswer = onAnswer; // (correct: boolean) => void
    this.onExit = onExit;     // () => void
    this.overlay = document.getElementById('question');
    this.textEl = document.getElementById('question-text');
    this.optionsEl = document.getElementById('question-options');
    this.feedbackEl = document.getElementById('question-feedback');
    this.navEl = document.getElementById('question-nav');
    this.active = false;
    this.answered = false;

    document.getElementById('question-next').addEventListener('click', () => this.next());
    document.getElementById('question-back').addEventListener('click', () => this.exit());
  }

  ask(question) {
    this.active = true;
    this.show(question);
    this.overlay.classList.remove('hidden');
  }

  show(question) {
    this.currentText = question.text;
    // Shuffle option order and remap the correct answer's index.
    const indices = question.options.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    this.current = {
      text: question.text,
      options: indices.map(i => question.options[i]),
      correct: indices.indexOf(question.correct),
    };
    this.answered = false;
    this.textEl.textContent = this.current.text;
    this.feedbackEl.textContent = '';
    this.navEl.classList.add('hidden');
    this.optionsEl.innerHTML = '';
    this.current.options.forEach((option, i) => {
      const btn = document.createElement('button');
      btn.textContent = option;
      btn.addEventListener('click', () => this.answer(i));
      this.optionsEl.append(btn);
    });
  }

  answer(index) {
    if (!this.active || this.answered) return;
    this.answered = true;
    const correct = index === this.current.correct;
    this.onAnswer(correct);
    this.feedbackEl.textContent = correct
      ? `Correct! +${this.reward} coins`
      : `Wrong. Correct answer: ${this.current.options[this.current.correct]}`;
    [...this.optionsEl.children].forEach(b => { b.disabled = true; });
    this.navEl.classList.remove('hidden');
  }

  next() {
    const questions = QuestionStore.load();
    let pool = questions;
    if (questions.length > 1 && this.currentText) {
      pool = questions.filter(q => q.text !== this.currentText);
    }
    if (pool.length === 0) {
      this.exit();
      return;
    }
    this.show(QuestionStore.random(pool));
  }

  exit() {
    this.active = false;
    this.overlay.classList.add('hidden');
    this.onExit();
  }
}
