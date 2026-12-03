/**
 * Chat Route
 * Handles AI assistant chat interactions
 */

const express = require('express');
const router = express.Router();
const geminiService = require('../services/geminiService');
const dataService = require('../services/dataService');

/**
 * POST /api/chat
 * Send a message to the AI assistant
 */
router.post('/', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({
        success: false,
        error: 'Message is required',
      });
    }

    // Check if Gemini is configured
    if (!geminiService.isConfigured()) {
      return res.status(503).json({
        success: false,
        error: 'AI service is not configured. Please add your Gemini API key to the .env file.',
      });
    }

    console.log(`[Chat] User message: ${message}`);

    // Get current issues for context
    const issues = await dataService.getAllIssues();

    // Get AI response
    const response = await geminiService.chatWithAssistant(message, issues);

    console.log(`[Chat] AI response generated`);

    res.json({
      success: true,
      response: response,
    });

  } catch (error) {
    console.error('[Chat] Error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to process chat message',
    });
  }
});

module.exports = router;
