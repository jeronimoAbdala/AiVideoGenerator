/**
 * callGemini — the ONE place in the app that calls the Gemini text API.
 * Every call is automatically tracked in usageTracker for cost visibility.
 *
 * Usage:
 *   const { callGemini } = require('../utils/geminiWrapper');
 *   const { text } = await callGemini('Write a script about...', { model: 'gemini-1.5-flash' });
 */
const usageTracker = require('../services/usageTracker');

const DEFAULT_MODEL = 'gemini-1.5-flash';

async function callGemini(prompt, { model = DEFAULT_MODEL, generationConfig = {} } = {}) {
  const { GoogleGenAI } = require('@google/genai');
  const appConfig = require('../config').getConfig();

  if (!appConfig.google.apiKey) {
    throw new Error('GEMINI_API_KEY not configured. Go to Settings to add your key.');
  }

  const ai = new GoogleGenAI({ apiKey: appConfig.google.apiKey });

  const response = await ai.models.generateContent({
    model,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig
  });

  const inputTokens  = response.usageMetadata?.promptTokenCount     || 0;
  const outputTokens = response.usageMetadata?.candidatesTokenCount  || 0;
  const text         = response.candidates?.[0]?.content?.parts?.[0]?.text || '';

  usageTracker.track({ model, inputTokens, outputTokens, prompt, type: 'text' });

  return { text, inputTokens, outputTokens };
}

module.exports = { callGemini };
