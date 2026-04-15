const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'dummy_key');

// @route   POST api/chatbot/ask
// @desc    Ask chatbot a question
// @access  Private
router.post('/ask', auth, async (req, res) => {
  const { question, language, context } = req.body;

  if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ msg: "GEMINI_API_KEY is not configured on the server." });
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

    const prompt = `
      You are Sahayak Assistant, an AI helper for the 'Serve Sahayak' web application.
      The application helps citizens in India discover and apply for government welfare schemes (student, farmer, housing, etc.).
      
      User Profile Context (Optional):
      ${context ? JSON.stringify(context) : 'No user context provided.'}
      
      User Question: ${question}
      
      Instructions:
      1. Answer the question helpfully and concisely.
      2. If you don't know the exact scheme, give general advice on how they might find it in the app.
      3. CRITICAL: You MUST answer strictly in the language requested here: ${language || 'English'}. Translate your entire response to this language.
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    res.json({ answer: responseText });
  } catch (err) {
    console.error("Chatbot Error:", err);
    res.status(500).send('AI Service Error');
  }
});

module.exports = router;
