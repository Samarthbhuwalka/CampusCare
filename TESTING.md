# CampusCare — Testing & Demo Guide

Complete guide for testing all features and preparing a successful hackathon demo.

---

## 🎯 Pre-Demo Checklist

Before your presentation:

- [ ] Server starts without errors
- [ ] API key is configured (green "API Ready" in sidebar)
- [ ] Dashboard loads with demo data
- [ ] All navigation links work
- [ ] No browser console errors
- [ ] Prepare 2-3 test images for live demo
- [ ] Browser is in full-screen mode
- [ ] Internet connection is stable

---

## 🧪 Feature Testing Matrix

### 1. Dashboard (Homepage)

**Test:** Load dashboard on startup

**Expected Results:**
- ✅ 5 stat cards show actual numbers
- ✅ Recent issues list displays 4 demo issues
- ✅ Category chart shows distribution
- ✅ Quick action buttons are clickable
- ✅ No loading skeletons remain visible

**How to Test:**
1. Open http://localhost:3000
2. Wait 1-2 seconds for data load
3. Verify numbers appear in all stat cards
4. Scroll down to see all sections

**Common Issues:**
- Stats show "—": Data failed to load, check server console
- Empty lists: `issues.json` might be empty
- Loading forever: Check API endpoint in network tab

---

### 2. AI-Powered Image Analysis

**Test:** Upload and analyze an image

**Test Images to Prepare:**
- Photo of a broken chair
- Photo of water damage/leak
- Photo of trash/sanitation issue
- Photo of damaged floor/wall

**Steps:**
1. Click "Report Issue" in sidebar
2. Upload test image (drag-and-drop or click)
3. Add optional description: "Broken chair in Room 304"
4. Select location: "Academic Block - Room 304"
5. Add reporter name (optional): "Test User"
6. Click "Analyze with Gemini AI"

**Expected Results:**
- ✅ Image preview appears
- ✅ Upload button becomes enabled
- ✅ Loading animation shows (3 steps animate)
- ✅ AI analysis completes in 3-10 seconds
- ✅ Result card displays with:
  - Generated title
  - Identified category
  - Priority badge
  - Department assignment
  - Description from AI
  - Recommended action
  - Reasoning

**Success Criteria:**
- AI correctly identifies the problem
- Category is relevant (not "Other" for obvious issues)
- Priority makes sense
- Description is specific to the image

**How to Verify Quality:**
- Description mentions visible details from photo
- Not generic responses like "Issue detected"
- Recommended action is actionable

**If Analysis Fails:**
- Check API key in `.env`
- Check server console for errors
- Try a clearer, well-lit photo
- Ensure file is under 10MB

---

### 3. Issue Submission

**Test:** Confirm and save AI-analyzed issue

**Steps:**
1. After AI analysis completes
2. Review the generated report
3. Click "Confirm & Submit Report"

**Expected Results:**
- ✅ Success toast appears
- ✅ Automatic redirect to "All Issues" page
- ✅ New issue appears in the grid
- ✅ Issue data is saved to `data/issues.json`

**Verification:**
```bash
# Check the JSON file
type data\issues.json
```

New issue should be at the end of the array.

---

### 4. Issue List & Filtering

**Test:** View and filter all issues

**Steps:**
1. Navigate to "All Issues"
2. Test search: Type "water"
3. Test filters:
   - Status: Select "Pending"
   - Priority: Select "High"
   - Category: Select "Plumbing"
4. Clear filters

**Expected Results:**
- ✅ All issues display in grid
- ✅ Search filters by title/description/location
- ✅ Status filter works
- ✅ Priority filter works
- ✅ Category filter works
- ✅ Filters combine (AND logic)
- ✅ Clear button resets all filters
- ✅ Result count updates

**Test Cases:**
| Filter | Expected Count (with demo data) |
|--------|----------------------------------|
| Status: Pending | 2 |
| Priority: High | 2 |
| Category: Plumbing | 1 |
| Search: "water" | 1 |

---

### 5. Issue Detail Modal

**Test:** View full issue details

**Steps:**
1. On "All Issues" page
2. Click any issue card
3. Modal should open

**Expected Results:**
- ✅ Modal displays with issue title
- ✅ Large image preview
- ✅ All fields visible
- ✅ Status badge shows current state
- ✅ Priority badge displays
- ✅ Action buttons appear (if not resolved)
- ✅ Close button works
- ✅ Click outside modal closes it

**Test Actions:**
- Click "Mark In Progress" → Status updates
- Click "Mark Resolved" → Status updates
- Verify toast notification appears
- Verify modal closes
- Reload page → Status persists

---

### 6. Status Updates

**Test:** Change issue status through workflow

**Test Workflow:**
1. Create new issue (use AI analysis)
2. Status should be "Pending"
3. Open issue detail
4. Click "Mark In Progress"
5. Verify status changes
6. Click "Mark Resolved"
7. Verify status changes

**Expected Results:**
- ✅ Status updates immediately
- ✅ Toast notification confirms
- ✅ Dashboard stats update
- ✅ Issue card reflects new status
- ✅ Status persists after refresh

**Verification:**
- Dashboard "In Progress" count increases/decreases
- Issue appears in correct filtered view

---

### 7. Resolution Hub

**Test:** Upload before/after photos

**Steps:**
1. Navigate to "Resolution Hub"
2. See list of pending issues
3. Click an issue in the list
4. Right panel shows issue details
5. Click "Upload Resolution Photo"
6. Select an image
7. Photo should appear in "After" column

**Expected Results:**
- ✅ Pending issues list shows non-resolved issues
- ✅ Selecting issue displays details
- ✅ Before photo visible
- ✅ After upload, side-by-side comparison visible
- ✅ "Mark Resolved" button available
- ✅ Resolution photo saved to `/uploads`

**Test Before/After:**
Prepare two photos:
- Before: Broken chair
- After: Fixed or new chair

Upload "after" photo to see comparison.

---

### 8. AI Assistant Chat

**Test:** Ask questions using natural language

**Suggested Test Questions:**

1. **"Which issues are most urgent?"**
   - Expected: Lists high/critical priority issues

2. **"How many water leakage issues are pending?"**
   - Expected: Counts issues matching criteria

3. **"What maintenance should be prioritized?"**
   - Expected: Recommendations based on priority

4. **"Summarize sanitation problems on campus"**
   - Expected: Lists sanitation category issues

5. **"Show me resolved issues"**
   - Expected: Lists resolved issues

**Expected Results:**
- ✅ Chat input accepts text
- ✅ Send button works
- ✅ User message appears on right
- ✅ AI response appears on left (3-5 seconds)
- ✅ Responses reference actual data
- ✅ Not generic chatbot responses
- ✅ Context panel shows live stats
- ✅ Suggested questions work

**Success Criteria:**
- AI mentions specific issue titles
- AI uses actual numbers from your data
- Responses are relevant and helpful

**If Responses Are Generic:**
- Gemini is working but not using context
- Check `geminiService.js` chat function
- Ensure issue data is passed correctly

---

### 9. Responsive Design

**Test:** Mobile and tablet layouts

**Desktop (1920x1080):**
- ✅ Sidebar visible
- ✅ All content readable
- ✅ No horizontal scroll

**Tablet (768px):**
- ✅ Sidebar still visible
- ✅ Grid adjusts to fewer columns
- ✅ Filters stack vertically

**Mobile (375px):**
- ✅ Sidebar hidden by default
- ✅ Hamburger menu appears
- ✅ Sidebar opens on tap
- ✅ All buttons reachable
- ✅ Forms usable
- ✅ Touch targets are large enough

**How to Test:**
1. Open browser DevTools (F12)
2. Click device toolbar icon
3. Test different screen sizes
4. Test orientation changes

---

### 10. Performance Testing

**Test:** Load times and responsiveness

**Metrics to Check:**

| Action | Expected Time |
|--------|---------------|
| Initial page load | < 2 seconds |
| AI image analysis | 3-10 seconds |
| Filter issues | Instant |
| Update status | < 1 second |
| Chat response | 2-5 seconds |

**How to Test:**
1. Open DevTools → Network tab
2. Refresh page
3. Check total load time
4. Test each major action
5. Monitor response times

**Red Flags:**
- Page takes > 5 seconds to load
- AI analysis takes > 20 seconds
- UI feels sluggish
- Images take forever to load

---

## 🎬 Demo Script (5-Minute Presentation)

### Slide 1: Problem (30 seconds)
**Say:** "Campus maintenance requests are slow and unstructured. Students report issues via email or forms, which are hard to categorize and prioritize."

**Show:** Dashboard with existing issues

---

### Slide 2: Solution (30 seconds)
**Say:** "CampusCare uses Google Gemini AI to automatically analyze photos of campus problems and generate structured maintenance reports."

**Show:** Report Issue page

---

### Slide 3: Live Demo - AI Analysis (2 minutes)

**Do:**
1. Upload a pre-prepared test image
2. Add brief description
3. Select location
4. Click "Analyze with Gemini AI"

**Say while loading:**
"Gemini AI is examining the image, identifying the problem type, assessing urgency, and generating recommendations..."

**When result appears:**
"Look at this — the AI correctly identified [the issue], categorized it as [category], assigned [priority] priority, and even suggested which department should handle it."

**Key point:** "This isn't a generic chatbot — it's analyzing the actual visual content."

---

### Slide 4: Issue Management (1 minute)

**Show:**
1. Click "Confirm & Submit"
2. Navigate to "All Issues"
3. Show filtering capabilities
4. Open an issue detail

**Say:** "Issues are tracked through their lifecycle. We can filter by priority, search by location, and update status as work progresses."

---

### Slide 5: AI Assistant (1 minute)

**Show:**
1. Navigate to AI Assistant
2. Ask: "Which issues are most urgent?"
3. Wait for response

**Say:** "Our AI assistant provides data-grounded insights. It's not inventing information — it's analyzing real campus data."

**Show context panel:** "It knows exactly what issues exist and can answer specific questions."

---

### Slide 6: Impact (30 seconds)

**Say:**
"CampusCare reduces reporting time from minutes to seconds, makes issue prioritization automatic, and creates transparency in campus maintenance."

**Closing:** "And it's all powered by Google Gemini's multimodal AI capabilities."

---

## 🐛 Common Issues & Fixes

### Issue: AI analysis returns generic descriptions

**Example:** "Issue detected in image"

**Cause:** Gemini couldn't identify specific problem

**Fix:**
- Use clearer, well-lit photos
- Add more context in description field
- Adjust prompt in `geminiService.js`

---

### Issue: Toast notifications don't appear

**Cause:** JavaScript error or CSS issue

**Fix:**
1. Check browser console for errors
2. Verify `showToast()` function exists
3. Check `.toast-container` CSS

---

### Issue: Images show broken icon

**Cause:** Image path incorrect or file missing

**Fix:**
- Check `uploads/` folder has images
- Verify `imagePath` in database starts with `/uploads/`
- Check server is serving static files

---

### Issue: Filters don't work

**Cause:** JavaScript error in `filterIssues()`

**Fix:**
1. Check browser console
2. Verify dropdown IDs match JavaScript
3. Test with demo data first

---

### Issue: Modal won't close

**Cause:** Click handler not working

**Fix:**
- Reload page
- Check `closeModal()` function
- Verify modal overlay has correct ID

---

## 📊 Success Metrics

Your demo is successful if:

✅ **AI Accuracy:** Gemini correctly identifies 80%+ of test images
✅ **Speed:** Analysis completes in < 10 seconds
✅ **Reliability:** No crashes during 5-minute demo
✅ **UI:** Smooth, polished, professional appearance
✅ **Value:** Judges understand the problem being solved

---

## 🏆 Judging Criteria Tips

### Best Use of Google Gemini API

**What judges look for:**
1. **Meaningful integration** (not just a chatbot)
2. **Practical use case** (solves real problem)
3. **Good UX** (AI is seamless, not gimmicky)
4. **Technical depth** (multimodal, structured output)

**How CampusCare excels:**
- ✅ Uses Gemini Vision API for image analysis
- ✅ Generates structured JSON output
- ✅ Contextual chat with real data
- ✅ Solves actual university problem
- ✅ Professional UI

**Emphasize during demo:**
- "Gemini analyzes the actual photo content"
- "It generates structured, actionable reports"
- "The AI assistant uses real campus data"
- "This saves real time for real people"

---

## 🎓 Troubleshooting Quick Reference

| Symptom | Likely Cause | Quick Fix |
|---------|--------------|-----------|
| "API Not Configured" | Missing API key | Add to `.env` |
| Analysis fails | Bad API key | Regenerate key |
| No images load | Static files issue | Check server.js |
| Stats show zero | Empty JSON | Restore demo data |
| Modal broken | JavaScript error | Check console |
| Slow loading | Large images | Compress uploads |
| Chat fails | Context issue | Check issue count |

---

## ✅ Final Pre-Demo Checklist

**30 Minutes Before:**
- [ ] Server is running
- [ ] Dashboard loads correctly
- [ ] Prepare 2-3 test images
- [ ] Test one full workflow
- [ ] Clear browser cache
- [ ] Close unnecessary apps
- [ ] Charge laptop
- [ ] Test microphone/screen share

**5 Minutes Before:**
- [ ] Open CampusCare in browser
- [ ] Load dashboard
- [ ] Have test images ready
- [ ] Full screen mode
- [ ] Mute notifications

**During Demo:**
- [ ] Speak clearly and confidently
- [ ] Let AI analysis complete (don't panic)
- [ ] Highlight Gemini's role
- [ ] Show enthusiasm
- [ ] Stick to your 5-minute script

---

## 🎉 You're Ready!

With thorough testing and preparation, you're set for a successful demo. CampusCare showcases:

- **Technical skill:** Full-stack development
- **AI integration:** Meaningful Gemini API use
- **Problem-solving:** Real-world application
- **Design:** Professional, polished UI

**Good luck at your hackathon! 🚀**

Remember: The goal isn't perfection — it's demonstrating value and your ability to build with AI.

**You've got this! 🌱**
