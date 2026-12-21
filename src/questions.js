// Questions are stored in localStorage so they persist between sessions.
// Each question: { text, options: [4 strings], correct: index of correct option }.

const STORAGE_KEY = 'stickwar.questions';

export class QuestionStore {
  static load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  static save(questions) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(questions));
  }

  static random(questions) {
    return questions[Math.floor(Math.random() * questions.length)];
  }
}
