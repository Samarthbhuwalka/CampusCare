/**
 * CampusCare — Gemini API Connection Test
 * Run: node test-gemini.js
 *
 * Tests:
 *   1. Key format validation
 *   2. Live Gemini connectivity (ping)
 *   3. Text-only complaint categorisation
 */

'use strict';
require('dotenv').config();

const { GoogleGenAI } = require('@google/genai');

const MODEL = 'gemini-3.5-flash-lite';
const KEY   = process.env.GEMINI_API_KEY || '';

// ─── helpers ─────────────────────────────────────────────────────────────────
function pass (label, detail = '') {
  console.log(`  ✅  ${label}${detail ? ' — ' + detail : ''}`);
}
function fail (label, detail = '') {
  console.error(`  ❌  ${label}${detail ? '\n      ' + detail : ''}`);
}
function sep () { console.log('─'.repeat(55)); }

async function runTests () {
  console.log('\n╔═══════════════════════════════════════════════════╗');
  console.log('║   CampusCare — Gemini API Integration Test        ║');
  console.log('╚═══════════════════════════════════════════════════╝\n');

  // ── TEST 1: Key format ──────────────────────────────────────────────────
  sep();
  console.log('TEST 1 — API Key Format\n');
  if (!KEY) {
    fail('GEMINI_API_KEY is empty', 'Add it to .env');
    process.exit(1);
  }
  if (!KEY.startsWith('AIza') && !KEY.startsWith('AQ.')) {
    fail(
      'Key format is wrong',
      `Current key starts with "${KEY.substring(0,8)}..."\n` +
      '      Get a valid key at https://aistudio.google.com/app/apikey'
    );
    process.exit(1);
  }
  pass('Key format looks valid', `${KEY.substring(0,8)}... (${KEY.length} chars)`);

  // ── TEST 2: Live ping ───────────────────────────────────────────────────
  sep();
  console.log('TEST 2 — Live Gemini Connectivity\n');
  const ai = new GoogleGenAI({ apiKey: KEY });

  let pingReply;
  try {
    const res = await ai.models.generateContent({
      model    : MODEL,
      contents : [{ role: 'user', parts: [{ text: 'Reply with one word: pong' }] }],
    });
    pingReply =
      res?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '(empty)';
    pass(`Model: ${MODEL}`, `replied: "${pingReply}"`);
  } catch (err) {
    fail('Gemini request failed', err.message);
    process.exit(1);
  }

  // ── TEST 3: Text complaint categorisation ─────────────────────────────
  sep();
  console.log('TEST 3 — Campus Complaint Categorisation\n');
  const complaint =
    'There is a water leak from the ceiling pipe in classroom B-204. ' +
    'The floor is wet and students cannot sit safely.';

  console.log(`  Complaint: "${complaint}"\n`);

  const prompt = `You are a campus maintenance triage assistant.
Complaint: "${complaint}"

Return a JSON object — raw, no markdown — with exactly:
{
  "category":           "<one of: Plumbing | Electrical | Furniture | Sanitation | Infrastructure | Safety | Other>",
  "priority":           "<one of: Low | Medium | High | Critical>",
  "department":         "<responsible team>",
  "recommended_action": "<concrete first step>",
  "reason":             "<brief justification>"
}`;

  try {
    const res = await ai.models.generateContent({
      model    : MODEL,
      contents : [{ role: 'user', parts: [{ text: prompt }] }],
    });

    let raw =
      res?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';

    // strip fences
    raw = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

    const obj = JSON.parse(raw);
    pass('AI categorised the complaint successfully');
    console.log('\n  Result:');
    console.log(`    Category  : ${obj.category}`);
    console.log(`    Priority  : ${obj.priority}`);
    console.log(`    Department: ${obj.department}`);
    console.log(`    Action    : ${obj.recommended_action}`);
    console.log(`    Reason    : ${obj.reason}`);
  } catch (err) {
    fail('Categorisation failed', err.message);
    process.exit(1);
  }

  // ── All passed ─────────────────────────────────────────────────────────
  sep();
  console.log('\n🎉  All tests passed! Gemini is fully integrated.\n');
  console.log('  Next step: restart the server and open http://localhost:3000\n');
  process.exit(0);
}

runTests().catch(err => {
  console.error('\n[Unexpected error]', err);
  process.exit(1);
});
