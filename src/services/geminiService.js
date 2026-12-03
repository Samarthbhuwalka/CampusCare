/**
 * CampusCare — Gemini AI Service
 *
 * SDK  : @google/genai v3  (official Google SDK, as requested)
 * Auth : GEMINI_API_KEY read from process.env — never exposed to the browser
 *
 * Public methods
 *   ping()                            — verify key & connectivity
 *   analyzeIssueImage(path, desc)     — multimodal image → structured JSON report
 *   categorizeTextComplaint(text)     — text-only → category + priority + action
 *   chatWithAssistant(message, issues)— grounded chat using real issue data
 */

'use strict';

const { GoogleGenAI } = require('@google/genai');
const fs = require('fs').promises;
const path = require('path');

// ─── Constants ────────────────────────────────────────────────────────────────
const MODEL          = 'gemini-3.5-flash-lite';     // verified working with this key
const VALID_CATS     = ['Plumbing','Electrical','Furniture','Sanitation','Infrastructure','Safety','Other'];
const VALID_PRIS     = ['Low','Medium','High','Critical'];

// ─── Service class ────────────────────────────────────────────────────────────
class GeminiService {
  constructor () {
    const key = process.env.GEMINI_API_KEY || '';

    if (!key) {
      console.error('[Gemini] ❌  GEMINI_API_KEY is not set in .env');
      this._ai    = null;
      this._ready = false;
      return;
    }

    if (!key.startsWith('AIza') && !key.startsWith('AQ.')) {
      console.error(
        '[Gemini] ❌  GEMINI_API_KEY looks wrong.\n' +
        '           Gemini keys always start with "AIza".\n' +
        '           Get one free at https://aistudio.google.com/app/apikey'
      );
      this._ai    = null;
      this._ready = false;
      return;
    }

    this._ai    = new GoogleGenAI({ apiKey: key });
    this._ready = true;
    console.log('[Gemini] ✅  SDK initialised — model:', MODEL);
  }

  // ── public: is the service ready? ──────────────────────────────────────────
  isConfigured () { return this._ready; }

  // ── public: lightweight connectivity test ──────────────────────────────────
  async ping () {
    this._requireReady();
    const res = await this._generate('Say exactly: pong', null);
    return res.trim().toLowerCase().includes('pong') ? 'pong' : res.trim();
  }

  // ── public: multimodal image analysis ─────────────────────────────────────
  async analyzeIssueImage (imagePath, userDescription = '') {
    this._requireReady();

    const imageBytes = await fs.readFile(imagePath);
    const b64        = imageBytes.toString('base64');
    const mime       = this._mime(imagePath);

    const prompt = [
      'You are an expert campus facilities-management AI.',
      userDescription ? `The reporter says: "${userDescription}"` : '',
      '',
      'Examine the image and return a JSON object — no prose, no markdown fences — with exactly these keys:',
      '{',
      '  "title":              "<max 60 chars, specific to the visible issue>",',
      `  "category":           "<one of: ${VALID_CATS.join(' | ')}>",`,
      '  "description":        "<2-3 factual sentences about what is visibly wrong>",',
      `  "priority":           "<one of: ${VALID_PRIS.join(' | ')}>",`,
      '  "department":         "<responsible maintenance department>",',
      '  "recommended_action": "<concrete first step>",',
      '  "reason":             "<why this priority, what risk if ignored>"',
      '}',
      '',
      'Rules:',
      '- Base ONLY on what is visible. Do not invent details.',
      '- If the image is too blurry to assess, set category "Other" and priority "Medium".',
      '- Output raw JSON only.',
    ].filter(Boolean).join('\n');

    const raw = await this._generate(prompt, { mimeType: mime, data: b64 });
    const obj = this._parseJSON(raw);
    this._validateReport(obj);
    return obj;
  }

  // ── public: text-only complaint categorisation ────────────────────────────
  async categorizeTextComplaint (text) {
    this._requireReady();

    const prompt = [
      'You are a campus maintenance triage assistant.',
      `Complaint: "${text}"`,
      '',
      'Return a JSON object — raw, no markdown — with exactly:',
      '{',
      `  "category":           "<one of: ${VALID_CATS.join(' | ')}>",`,
      `  "priority":           "<one of: ${VALID_PRIS.join(' | ')}>",`,
      '  "department":         "<responsible team>",',
      '  "recommended_action": "<concrete first step>",',
      '  "reason":             "<brief justification>"',
      '}',
    ].join('\n');

    const raw = await this._generate(prompt, null);
    const obj = this._parseJSON(raw);

    // normalise
    if (!VALID_CATS.includes(obj.category)) obj.category = 'Other';
    if (!VALID_PRIS.includes(obj.priority)) obj.priority = 'Medium';
    return obj;
  }

  // ── public: grounded AI chat using real issue data ────────────────────────
  async chatWithAssistant (userMessage, issues) {
    this._requireReady();

    const ctx = this._buildContext(issues);

    const prompt = [
      'You are CampusCare AI Assistant — a campus maintenance management expert.',
      '',
      '## Live Campus Data',
      `Total issues : ${ctx.total}`,
      `Pending      : ${ctx.pending}`,
      `In Progress  : ${ctx.inProgress}`,
      `Resolved     : ${ctx.resolved}`,
      `High/Critical: ${ctx.urgent}`,
      '',
      '## Category Breakdown',
      ctx.categories,
      '',
      '## Five Most Recent Issues',
      ctx.recent,
      '',
      '## User Question',
      userMessage,
      '',
      '## Instructions',
      '- Answer using ONLY the data above. Do not invent issues or numbers.',
      '- Be concise, professional, and actionable.',
      '- If the data does not cover the question, say so honestly.',
    ].join('\n');

    return await this._generate(prompt, null);
  }

  // ── public: generate campus intelligence insights from real issue data ────
  async generateInsights (issues) {
    this._requireReady();

    const ctx = this._buildContext(issues);

    // Build category frequency for top category
    const catMap = {};
    issues.forEach(i => { catMap[i.category] = (catMap[i.category] || 0) + 1; });
    const topCategory = Object.entries(catMap).sort((a,b) => b[1]-a[1])[0];

    // Build location frequency for recurring locations
    const locMap = {};
    issues.forEach(i => { locMap[i.location] = (locMap[i.location] || 0) + 1; });
    const recurringLocs = Object.entries(locMap)
      .filter(([,n]) => n > 1)
      .sort((a,b) => b[1]-a[1])
      .slice(0, 3)
      .map(([loc,n]) => `${loc} (${n} reports)`);

    const highUnresolved = issues.filter(
      i => (i.priority === 'High' || i.priority === 'Critical') && i.status !== 'Resolved'
    ).length;

    const prompt = [
      'You are a campus facilities intelligence system.',
      'Based on this real campus issue data, generate a JSON insights report.',
      '',
      '## Data',
      `Total issues: ${issues.length}`,
      `Pending: ${ctx.pending}`,
      `In Progress: ${ctx.inProgress}`,
      `Resolved: ${ctx.resolved}`,
      `High/Critical unresolved: ${highUnresolved}`,
      `Top category: ${topCategory ? topCategory[0] + ' (' + topCategory[1] + ' reports)' : 'None'}`,
      `Recurring locations: ${recurringLocs.length ? recurringLocs.join(', ') : 'None'}`,
      '',
      '## Recent Issues',
      ctx.recent,
      '',
      '## Category Breakdown',
      ctx.categories,
      '',
      'Return ONLY a raw JSON object (no markdown) with exactly these keys:',
      '{',
      '  "campus_health_score": <integer 0-100 based on ratio of resolved to total>,',
      '  "health_label": "<one of: Critical | Poor | Fair | Good | Excellent>",',
      '  "top_category": "<most reported category name>",',
      '  "top_category_count": <number>,',
      '  "high_priority_unresolved": <number>,',
      '  "recurring_locations": ["<loc1>", "<loc2>"],',
      '  "maintenance_recommendations": ["<rec1>", "<rec2>", "<rec3>"],',
      '  "campus_health_summary": "<2-sentence factual summary based only on data above>"',
      '}',
      '',
      'Rules:',
      '- Use ONLY the numbers provided above. Do not invent data.',
      '- health score = Math.round((resolved / Math.max(total,1)) * 100)',
      '- If total is 0, return health_score 100 and health_label Excellent.',
      '- maintenance_recommendations must be actionable, specific to the data.',
      '- Output raw JSON only.',
    ].join('\n');

    const raw = await this._generate(prompt, null);
    const obj = this._parseJSON(raw);

    // Safety: overwrite computed numbers with real values so Gemini cannot fabricate them
    obj.high_priority_unresolved = highUnresolved;
    obj.top_category             = topCategory ? topCategory[0] : 'None';
    obj.top_category_count       = topCategory ? topCategory[1] : 0;
    obj.recurring_locations      = recurringLocs;

    // Clamp score
    if (typeof obj.campus_health_score !== 'number') {
      obj.campus_health_score = Math.round((ctx.resolved / Math.max(issues.length, 1)) * 100);
    }
    obj.campus_health_score = Math.max(0, Math.min(100, obj.campus_health_score));

    return obj;
  }

  // ── private: single call to Gemini ────────────────────────────────────────
  async _generate (prompt, inlineImage) {
    const contents = inlineImage
      ? [
          { role: 'user', parts: [
              { inlineData: { mimeType: inlineImage.mimeType, data: inlineImage.data } },
              { text: prompt },
          ]},
        ]
      : [{ role: 'user', parts: [{ text: prompt }] }];

    try {
      const response = await this._ai.models.generateContent({
        model   : MODEL,
        contents,
      });

      // @google/genai v3 returns response.candidates[0].content.parts[0].text
      const text =
        response?.candidates?.[0]?.content?.parts?.[0]?.text ??
        response?.text ??
        '';

      if (!text) throw new Error('Empty response from Gemini');
      return text;

    } catch (err) {
      // Translate common API errors into clear messages
      const msg = err.message || '';
      if (msg.includes('API_KEY_INVALID') || msg.includes('400') || msg.includes('401')) {
        throw new Error(
          'Gemini API key is invalid. ' +
          'Get a valid key at https://aistudio.google.com/app/apikey ' +
          'and update GEMINI_API_KEY in your .env file.'
        );
      }
      if (msg.includes('429') || msg.toLowerCase().includes('quota')) {
        throw new Error('Gemini quota exceeded. Wait a minute and try again.');
      }
      if (msg.includes('503') || msg.toLowerCase().includes('unavailable')) {
        throw new Error('Gemini service temporarily unavailable. Try again shortly.');
      }
      throw err;
    }
  }

  // ── private: throw if not initialised ────────────────────────────────────
  _requireReady () {
    if (!this._ready) {
      throw new Error(
        'Gemini API is not configured. ' +
        'Add a valid GEMINI_API_KEY (starts with "AIza") to your .env file. ' +
        'Get one free at https://aistudio.google.com/app/apikey'
      );
    }
  }

  // ── private: strip markdown fences, parse JSON ───────────────────────────
  _parseJSON (text) {
    let clean = text.trim();
    // remove ```json ... ``` or ``` ... ```
    clean = clean.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/i, '').trim();
    // some models wrap in a stray object label
    clean = clean.replace(/^[a-zA-Z_]+\s*=\s*/, '');
    try {
      return JSON.parse(clean);
    } catch {
      // last resort: extract first {...} block
      const m = clean.match(/\{[\s\S]*\}/);
      if (m) {
        try { return JSON.parse(m[0]); } catch { /* fall through */ }
      }
      console.error('[Gemini] Could not parse response:', clean.substring(0, 300));
      throw new Error('AI returned an unexpected format. Please try again.');
    }
  }

  // ── private: validate required fields ────────────────────────────────────
  _validateReport (obj) {
    const required = ['title','category','description','priority','department','recommended_action','reason'];
    for (const f of required) {
      if (!obj[f]) obj[f] = f === 'priority' ? 'Medium' : f === 'category' ? 'Other' : 'Not specified';
    }
    if (!VALID_CATS.includes(obj.category)) obj.category = 'Other';
    if (!VALID_PRIS.includes(obj.priority)) obj.priority = 'Medium';
  }

  // ── private: build structured context for chat ────────────────────────────
  _buildContext (issues) {
    const catMap = {};
    issues.forEach(i => { catMap[i.category] = (catMap[i.category] || 0) + 1; });

    return {
      total      : issues.length,
      pending    : issues.filter(i => i.status === 'Pending').length,
      inProgress : issues.filter(i => i.status === 'In Progress').length,
      resolved   : issues.filter(i => i.status === 'Resolved').length,
      urgent     : issues.filter(i => i.priority === 'High' || i.priority === 'Critical').length,
      categories : Object.entries(catMap).map(([c,n]) => `  ${c}: ${n}`).join('\n') || '  (none)',
      recent     : issues
        .slice().sort((a,b) => new Date(b.reportedAt) - new Date(a.reportedAt))
        .slice(0, 5)
        .map(i => `  [${i.priority}] ${i.title} — ${i.status} @ ${i.location}`)
        .join('\n') || '  (none)',
    };
  }

  // ── private: derive MIME type from file extension ─────────────────────────
  _mime (filePath) {
    const map = { jpg:'image/jpeg', jpeg:'image/jpeg', png:'image/png', gif:'image/gif', webp:'image/webp' };
    return map[path.extname(filePath).replace('.','').toLowerCase()] || 'image/jpeg';
  }
}

module.exports = new GeminiService();
