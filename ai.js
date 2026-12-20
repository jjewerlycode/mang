const AI = (() => {
  async function translateText(text, opts) {
    const s = Storage.getSettings();
    if (!s.aiKey) return { text: 'Добавь API-ключ в настройках' };
    try {
      const res = await fetch((s.aiBase || 'https://api.openai.com/v1') + '/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + s.aiKey,
        },
        body: JSON.stringify({
          model: s.aiModel || 'gpt-4o-mini',
          messages: [
            { role: 'system', content: 'Ты помощник по комиксам. Отвечай кратко на русском.' },
            { role: 'user', content: text },
          ],
          temperature: 0.4,
        }),
      });
      const data = await res.json();
      return { text: data.choices?.[0]?.message?.content || JSON.stringify(data) };
    } catch (e) {
      return { text: 'Ошибка AI: ' + e.message };
    }
  }
  return { translateText };
})();
