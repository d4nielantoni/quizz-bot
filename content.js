(function () {
  function extractQuizzes() {
    const quizElements = document.querySelectorAll('.content .formulation');
    const quizzes = [];

    quizElements.forEach((quizEl) => {
      const questionEl = quizEl.querySelector('.qtext');
      const optionEls = quizEl.querySelectorAll('.radio-custom label');

      if (!questionEl || optionEls.length < 2) return;

      const question = questionEl.innerText.trim();
      const options = {};

      optionEls.forEach((label, index) => {
        const letter = String.fromCharCode(65 + index); // A B C D
        const textEl = label.querySelector('.flex-fill');
        if (textEl) {
          options[letter] = textEl.innerText.trim();
        }
      });

      if (Object.keys(options).length >= 2) {
        quizzes.push({ question, options });
      }
    });

    return quizzes;
  }

  function markAnswer(quizEl, letter) {
    if (!letter) return;

    const index = letter.charCodeAt(0) - 65;
    const inputs = quizEl.querySelectorAll('.radio-custom input[type="radio"]');

    if (!inputs[index]) {
      console.error("[QuizBot] Alternativa não encontrada:", letter);
      return;
    }

    inputs[index].click();
    console.log("[QuizBot] Alternativa marcada:", letter);
  }

  function sendToBackground(quiz, quizEl) {
    chrome.runtime.sendMessage(
      { type: "ASK_GEMINI", payload: quiz },
      (response) => {
        if (!response || !response.answer) {
          console.error("[QuizBot] Resposta inválida");
          return;
        }

        markAnswer(quizEl, response.answer);
      }
    );
  }

  function run() {
    const quizzes = extractQuizzes();
    if (quizzes.length === 0) {
      alert("Nenhum quiz encontrado na página.");
      return;
    }

    const quizElements = document.querySelectorAll('.content .formulation');
    quizzes.forEach((quiz, index) => {
      console.log("[QuizBot] Pergunta detectada:", quiz);
      sendToBackground(quiz, quizElements[index]);
    });
  }

  function injectUI() {
    const ui = document.createElement('div');
    ui.id = 'quiz-bot-ui';
    ui.innerHTML = `
      <div style="position: fixed; top: 10px; right: 10px; background: white; border: 1px solid #ccc; padding: 10px; z-index: 10000; width: 300px;">
        <button id="answer-quiz-page">Responder Questionário</button>
      </div>
    `;
    document.body.appendChild(ui);

    document.getElementById('answer-quiz-page').addEventListener('click', run);
  }

  // Inject UI on load
//   injectUI();

  // Listen for messages from popup
  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === 'RUN_QUIZ') {
      run();
    }
  });
})();
