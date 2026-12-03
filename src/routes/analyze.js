/**
 * Analyze Route
 * POST /api/analyze   — multimodal image analysis (Gemini Vision)
 * GET  /api/analyze/ping — connectivity + key test
 * POST /api/analyze/text — text-only complaint categorisation
 */

'use strict';

const express = require('express');
const router  = express.Router();
const { upload, handleUploadError } = require('../middleware/upload');
const gemini  = require('../services/geminiService');

// ── GET /api/analyze/ping ─────────────────────────────────────────────────────
router.get('/ping', async (req, res) => {
  if (!gemini.isConfigured()) {
    return res.status(503).json({
      success : false,
      error   : 'Gemini API key is not configured or is invalid. ' +
                'Keys must start with "AIza". ' +
                'Get one free at https://aistudio.google.com/app/apikey',
    });
  }

  try {
    const reply = await gemini.ping();
    return res.json({ success: true, reply, model: 'gemini-3.5-flash-lite' });
  } catch (err) {
    console.error('[Ping] Error:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ── POST /api/analyze/text ────────────────────────────────────────────────────
router.post('/text', async (req, res) => {
  const { complaint } = req.body;
  if (!complaint || !complaint.trim()) {
    return res.status(400).json({ success: false, error: 'complaint field is required' });
  }
  if (!gemini.isConfigured()) {
    return res.status(503).json({ success: false, error: 'Gemini API not configured' });
  }

  try {
    const result = await gemini.categorizeTextComplaint(complaint.trim());
    return res.json({ success: true, result });
  } catch (err) {
    console.error('[TextAnalyze] Error:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ── POST /api/analyze ─────────────────────────────────────────────────────────
router.post('/', upload.single('image'), handleUploadError, async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: 'No image file uploaded' });
  }
  if (!gemini.isConfigured()) {
    return res.status(503).json({
      success : false,
      error   : 'Gemini API key is not configured. ' +
                'Add a valid GEMINI_API_KEY (starts with "AIza") to your .env file.',
    });
  }

  const userDescription = (req.body.description || '').trim();
  console.log(`[Analyze] File: ${req.file.filename}  Desc: ${userDescription || '(none)'}`);

  try {
    const analysis = await gemini.analyzeIssueImage(req.file.path, userDescription);
    return res.json({
      success   : true,
      analysis,
      imagePath : `/uploads/${req.file.filename}`,
    });
  } catch (err) {
    console.error('[Analyze] Error:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
