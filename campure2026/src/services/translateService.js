export const translateText = async (text, targetLanguage) => {
  if (!text) return text;
  
  // ប្រសិនបើប្ដូរមកភាសាខ្មែរវិញ មិនបាច់ហៅ API ក៏បាន ឬបញ្ជូនអត្ថបទដើម
  if (targetLanguage === 'km') return text;

  const API_KEY = "AIzaSyDPXoHmyIZ1kHsbohe1ropnBSjNQ1L0ORg";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `Translate the following company website text into English. Return ONLY the translated text without extra explanation, quotation marks, or notes: "${text}"`
          }]
        }]
      })
    });

    const data = await response.json();
    const translatedText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return translatedText ? translatedText.trim() : text;
    
  } catch (error) {
    console.error("AI Translation Error:", error);
    return text;
  }
};