// Editor overlay: create and delete multiple-choice questions.
// Each question has 4 options and one marked correct answer.

import { QuestionStore } from './questions.js?v=2';

export class QuestionEditor {
  constructor(onClose) {
    this.overlay = document.getElementById('editor');
    this.listEl = document.getElementById('question-list');
    this.form = document.getElementById('question-form');
    this.textInput = document.getElementById('q-text');
    this.optionInputs = [...document.querySelectorAll('.q-option')];
    this.correctSelect = document.getElementById('q-correct');

    this.form.addEventListener('submit', (e) => this.addQuestion(e));
    document.getElementById('editor-close').addEventListener('click', onClose);
  }

  open() {
    this.renderList();
    this.overlay.classList.remove('hidden');
  }

  close() {
    this.overlay.classList.add('hidden');
  }

  addQuestion(e) {
    e.preventDefault();
    const questions = QuestionStore.load();
    questions.push({
      text: this.textInput.value.trim(),
      options: this.optionInputs.map(i => i.value.trim()),
      correct: Number(this.correctSelect.value),
    });
    QuestionStore.save(questions);
    this.form.reset();
    this.renderList();
  }

  deleteQuestion(index) {
    const questions = QuestionStore.load();
    questions.splice(index, 1);
    QuestionStore.save(questions);
    this.renderList();
  }

  renderList() {
    const questions = QuestionStore.load();
    this.listEl.innerHTML = '';
    questions.forEach((q, i) => {
      const item = document.createElement('div');
      item.className = 'q-item';
      const label = document.createElement('span');
      label.textContent = `${i + 1}. ${q.text} (correct: ${q.options[q.correct]})`;
      const del = document.createElement('button');
      del.textContent = 'Delete';
      del.addEventListener('click', () => this.deleteQuestion(i));
      item.append(label, del);
      this.listEl.append(item);
    });
  }
}
