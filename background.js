chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type !== "ASK_GEMINI") return;

  chrome.storage.sync.get(['geminiApiKey'], async (result) => {
    const apiKey = result.geminiApiKey;
    if (!apiKey) {
      console.error("[QuizBot] API Key não configurada");
      sendResponse({ answer: null });
      return;
    }

    try {
      const answer = await askGemini(message.payload, apiKey);
      sendResponse({ answer });
    } catch (err) {
      console.error("[QuizBot] Erro Gemini:", err);
      sendResponse({ answer: null });
    }
  });

  return true;
});

async function askGemini({ question, options }, apiKey) {
  const alternatives = Object.entries(options).map(([key, value]) => `${key}) ${value}`).join('\n');
  const prompt = `
Pergunta:
${question}

Alternativas:
${alternatives}

Responda SOMENTE com a letra correta (A, B, C, etc.).
`;
  console.log("[QuizBot] Prompt enviado:", prompt);
  console.log("[QuizBot] Opções disponíveis:", Object.keys(options));

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    }
  );

  const data = await response.json();
  console.log("[QuizBot] Resposta completa da API:", data);

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim().toUpperCase();
  console.log("[QuizBot] Texto extraído:", text);

  if (!text || !Object.keys(options).includes(text)) {
    console.error("[QuizBot] Resposta do Gemini:", data?.candidates?.[0]?.content?.parts?.[0]?.text);
    throw new Error("Resposta inesperada do Gemini: " + text);
  }

  return text;
}
