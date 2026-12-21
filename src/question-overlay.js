// In-game question overlay: asks a multiple-choice question and
// reports whether the answer was correct. The battle is paused
// by main.js while a question is active.

export class QuestionOverlay {
  constructor(reward, onResult) {
    this.reward = reward;
    this.onResult = onResult; // (correct: boolean) => void
    this.overlay = document.getElementById('question');
    this.textEl = document.getElementById('question-text');
    this.optionsEl = document.getElementById('question-options');
    this.feedbackEl = document.getElementById('question-feedback');
    this.active = false;
  }

  ask(question) {
    this.active = true;
    this.current = question;
    this.textEl.textContent = question.text;
    this.feedbackEl.textContent = '';
    this.optionsEl.innerHTML = '';
    question.options.forEach((option, i) => {
      const btn = document.createElement('button');
      btn.textContent = option;
      btn.addEventListener('click', () => this.answer(i));
      this.optionsEl.append(btn);
    });
    this.overlay.classList.remove('hidden');
  }

  answer(index) {
    if (!this.active) return;
    this.active = false;
    const correct = index === this.current.correct;
    this.feedbackEl.textContent = correct
      ? `Correct! +${this.reward} coins`
      : `Wrong. Correct answer: ${this.current.options[this.current.correct]}`;
    [...this.optionsEl.children].forEach(b => { b.disabled = true; });
    setTimeout(() => {
      this.overlay.classList.add('hidden');
      this.onResult(correct);
    }, 1500);
  }
}
