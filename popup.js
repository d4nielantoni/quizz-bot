document.addEventListener('DOMContentLoaded', () => {
  // Load saved API key
  chrome.storage.sync.get(['geminiApiKey'], (result) => {
    if (result.geminiApiKey) {
      document.getElementById('api-key-input').value = result.geminiApiKey;
    }
  });

  document.getElementById('save-api-key').addEventListener('click', () => {
    const key = document.getElementById('api-key-input').value.trim();
    if (key) {
      chrome.storage.sync.set({ geminiApiKey: key }, () => {
        alert('API Key salva!');
      });
    } else {
      alert('Digite uma API Key válida.');
    }
  });

  document.getElementById('answer-quiz').addEventListener('click', () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0] && tabs[0].url.startsWith('https://icev.digital/mod/quiz')) {
        chrome.tabs.sendMessage(tabs[0].id, { type: 'RUN_QUIZ' });
      } else {
        alert('Esta página não é um quiz válido.');
      }
    });
  });
});