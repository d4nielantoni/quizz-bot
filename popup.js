document.addEventListener('DOMContentLoaded', () => {
  // Load saved API key
  browser.storage.sync.get(['geminiApiKey']).then((result) => {
    if (result.geminiApiKey) {
      document.getElementById('api-key-input').value = result.geminiApiKey;
    }
  });

  document.getElementById('save-api-key').addEventListener('click', () => {
    const key = document.getElementById('api-key-input').value.trim();
    if (key) {
      browser.storage.sync.set({ geminiApiKey: key }).then(() => {
        alert('API Key salva!');
      });
    } else {
      alert('Digite uma API Key válida.');
    }
  });

  document.getElementById('answer-quiz').addEventListener('click', () => {
    browser.tabs.query({ active: true, currentWindow: true }).then((tabs) => {
      if (tabs[0] && tabs[0].url.startsWith('https://icev.digital/mod/quiz')) {
        browser.tabs.sendMessage(tabs[0].id, { type: 'RUN_QUIZ' });
      } else {
        alert('Esta página não é um quiz válido.');
      }
    });
  });
});
