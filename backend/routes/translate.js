const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'dummy_key');

// @route   POST api/translate/schemes
// @desc    Translate an array of schemes using Gemini
// @access  Public
router.post('/schemes', async (req, res) => {
  const { schemes, targetLanguage } = req.body;

  if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ msg: "GEMINI_API_KEY is not configured. English fallback active." });
  }

  if (targetLanguage === 'en' || !schemes || schemes.length === 0) {
      return res.json(schemes);
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

    // Map the language code to the full language name because LLMs struggle with ISO 2 codes natively sometimes
    const langMap = {
      'hi': 'Hindi',
      'ta': 'Tamil',
      'te': 'Telugu',
      'kn': 'Kannada',
      'ml': 'Malayalam',
      'mr': 'Marathi',
      'gu': 'Gujarati',
      'bn': 'Bengali',
      'pa': 'Punjabi',
      'or': 'Odia'
    };
    const explicitLanguageName = langMap[targetLanguage] || targetLanguage;

    const prompt = `
      You are an expert translator contextually aware of Indian government policies.
      Translate the following JSON array of schemes from English to ${explicitLanguageName}.
      Only translate the "name", "description", "benefits", "eligible_category", "life_event", "required_documents", and "application_steps" fields.
      DO NOT alter the "id", "external_link", "income_limit", "eligibility_score" or any integer/URL data.
      Return STRICTLY a raw JSON array. DO NOT append markdown blocks like \`\`\`json.
      
      Schemes: ${JSON.stringify(schemes)}
    `;

    const result = await model.generateContent(prompt);
    let translatedText = result.response.text();
    
    // Failsafe JSON extraction in case they still inject markdown or pre-text
    const jsonStart = translatedText.indexOf('[');
    const jsonEnd = translatedText.lastIndexOf(']');
    if (jsonStart !== -1 && jsonEnd !== -1) {
        translatedText = translatedText.substring(jsonStart, jsonEnd + 1);
    }
    
    const translatedArray = JSON.parse(translatedText);
    res.json(translatedArray);
  } catch (err) {
    console.error("Translation Error Details:", err.message);
    res.status(500).send('Translation failed, falling back to English.');
  }
});

module.exports = router;
