# CampusCare — Complete Setup Guide

This guide will help you get CampusCare running on your local machine for development and testing.

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

### Required Software
1. **Node.js** (v16 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`
   - Should show v16.x.x or higher

2. **npm** (v8 or higher)
   - Comes with Node.js
   - Verify installation: `npm --version`
   - Should show v8.x.x or higher

3. **Google Gemini API Key**
   - Required for AI features
   - Get one for FREE at: https://aistudio.google.com/app/apikey
   - Sign in with your Google account
   - Click "Get API Key" → "Create API Key"
   - Copy the key (you'll need it in Step 4)

### Optional (but recommended)
- **Git** — For version control
- **VS Code** — Best editor for this project
- **Postman** — For testing API endpoints

---

## 🚀 Installation Steps

### Step 1: Navigate to Project Directory

Open your terminal (Command Prompt, PowerShell, or Terminal):

```bash
cd e:\CampusCare
```

### Step 2: Install Node.js Dependencies

Install all required packages:

```bash
npm install
```

**What this installs:**
- `express` — Web server framework
- `@google/generative-ai` — Official Gemini SDK
- `multer` — File upload handling
- `dotenv` — Environment variable management
- `uuid` — Unique ID generation

**Expected output:**
```
added 50 packages, and audited 51 packages in 5s
```

If you see any warnings about vulnerabilities, they're normal for development.

### Step 3: Verify Installation

Check that node_modules folder was created:

```bash
dir node_modules
```

You should see many folders (express, multer, dotenv, etc.)

### Step 4: Configure Environment Variables

**CRITICAL STEP:** You must configure your Gemini API key.

1. Open the `.env` file in the project root
2. Replace `your_gemini_api_key_here` with your actual API key

**Before:**
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

**After:**
```env
GEMINI_API_KEY=AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYz1234567
```

**Security Note:** Never commit the `.env` file to Git. It's already in `.gitignore`.

### Step 5: Verify File Structure

Ensure all required files exist:

```
CampusCare/
├── data/
│   └── issues.json          ✓ Demo data
├── public/
│   ├── css/
│   │   └── styles.css       ✓ UI styles
│   ├── js/
│   │   └── app.js           ✓ Frontend logic
│   ├── images/
│   │   └── placeholder.svg  ✓ Fallback image
│   └── index.html           ✓ Main page
├── src/
│   ├── middleware/
│   │   └── upload.js        ✓ Upload handler
│   ├── routes/
│   │   ├── analyze.js       ✓ AI analysis
│   │   ├── chat.js          ✓ AI chat
│   │   └── issues.js        ✓ CRUD operations
│   └── services/
│       ├── dataService.js   ✓ Data management
│       └── geminiService.js ✓ AI integration
├── uploads/                 ✓ Image storage (empty)
├── .env                     ✓ Configuration
├── package.json             ✓ Dependencies
├── server.js                ✓ Main server
└── README.md                ✓ Documentation
```

### Step 6: Start the Development Server

Run the server:

```bash
npm start
```

**Expected output:**
```
╔════════════════════════════════════════╗
║       CampusCare Server Started         ║
╚════════════════════════════════════════╝

🚀 Server running at: http://localhost:3000
📁 Serving static files from: ./public
🔑 Gemini API Key: ✅ Configured

Press Ctrl+C to stop the server.
```

**If you see:**
- `✅ Configured` → Great! API key is set up correctly
- `❌ Missing – add to .env` → Go back to Step 4

### Step 7: Open in Browser

Open your browser and navigate to:

```
http://localhost:3000
```

You should see the CampusCare dashboard with demo data.

---

## ✅ Verification Checklist

Test each feature to ensure everything works:

### 1. Dashboard Loading
- [ ] Dashboard page loads
- [ ] Statistics show numbers (not "—")
- [ ] Recent issues are visible
- [ ] Category chart displays data
- [ ] No console errors

### 2. API Status
- [ ] Sidebar shows "API Ready" (green dot)
- [ ] If it shows "API Not Configured", check your `.env` file

### 3. Report Issue (AI Analysis)
- [ ] Navigate to "Report Issue"
- [ ] Upload a test image (any photo)
- [ ] Select a location
- [ ] Click "Analyze with Gemini AI"
- [ ] Loading animation appears
- [ ] AI analysis result displays
- [ ] Can submit the report

### 4. View Issues
- [ ] Navigate to "All Issues"
- [ ] Demo issues are visible
- [ ] Can filter by status/priority/category
- [ ] Can search by keywords
- [ ] Can click to view details

### 5. Resolution Hub
- [ ] Navigate to "Resolution Hub"
- [ ] Pending issues appear in list
- [ ] Can select an issue
- [ ] Can upload resolution photo
- [ ] Can update status

### 6. AI Assistant
- [ ] Navigate to "AI Assistant"
- [ ] Type a question
- [ ] Get a response from Gemini
- [ ] Context stats are visible

---

## 🔧 Troubleshooting

### Problem: `npm: command not found`

**Solution:** Node.js is not installed or not in PATH
1. Download Node.js from https://nodejs.org/
2. Run the installer
3. Restart your terminal
4. Try again

### Problem: `npm install` fails

**Solution 1:** Clear npm cache
```bash
npm cache clean --force
npm install
```

**Solution 2:** Delete node_modules and try again
```bash
rmdir /s /q node_modules
npm install
```

### Problem: Server won't start

**Error:** `Error: Cannot find module 'express'`
- Run `npm install` again

**Error:** `Port 3000 is already in use`
- Another app is using port 3000
- Change PORT in `.env` to 3001 or 8080
- Or kill the process using port 3000

### Problem: "API Not Configured" in sidebar

**Cause:** Gemini API key is missing or invalid

**Solution:**
1. Open `.env` file
2. Check that `GEMINI_API_KEY` has your actual API key
3. No quotes needed: `GEMINI_API_KEY=AIzaSy...`
4. Restart the server

### Problem: Image upload fails

**Cause 1:** File too large (max 10MB)
- Compress the image
- Use a smaller file

**Cause 2:** Wrong file format
- Only JPEG, PNG, GIF, WebP allowed
- Convert to supported format

### Problem: AI analysis fails with "quota exceeded"

**Cause:** Gemini API free tier quota reached

**Solution:**
- Wait for quota reset (usually 60 seconds)
- Upgrade to paid tier if needed
- For hackathon demos, use sparingly

### Problem: Images don't display

**Cause:** Images folder missing or permissions issue

**Solution:**
```bash
mkdir public\images
mkdir uploads
```

Ensure folders exist and are writable.

### Problem: Dashboard shows zero issues

**Cause:** `issues.json` is empty or corrupted

**Solution:**
Restore demo data:
```bash
# Backup current file
copy data\issues.json data\issues.backup.json

# Download fresh demo data or manually edit issues.json
```

---

## 🌐 Network Access

### Access from other devices on same network

1. Find your IP address:
   ```bash
   ipconfig
   ```
   Look for "IPv4 Address" (e.g., 192.168.1.100)

2. Update server.js to listen on all interfaces:
   ```javascript
   app.listen(PORT, '0.0.0.0', () => { ... });
   ```

3. Access from other device:
   ```
   http://192.168.1.100:3000
   ```

4. **Security:** Only do this on trusted networks

---

## 📱 Testing on Mobile

### Option 1: Same WiFi network
- Use IP address method above
- Open in mobile browser

### Option 2: Localhost tunnel (ngrok)
1. Install ngrok: https://ngrok.com/
2. Run: `ngrok http 3000`
3. Use provided HTTPS URL

---

## 🧹 Cleanup & Maintenance

### Clear uploaded images
```bash
rmdir /s /q uploads
mkdir uploads
```

### Reset to demo data
Restore `data/issues.json` from backup or regenerate.

### Clear all issues
Edit `data/issues.json`:
```json
{
  "issues": []
}
```

---

## 🔄 Updating Dependencies

Check for updates:
```bash
npm outdated
```

Update all packages:
```bash
npm update
```

Update specific package:
```bash
npm install express@latest
```

---

## 📊 Development vs Production

### Current Setup (Development)
- JSON file storage
- No authentication
- Detailed error messages
- Auto-restart not included

### For Production Deployment
See `DEPLOYMENT.md` for:
- Database setup (MongoDB/PostgreSQL)
- Environment configuration
- Security hardening
- Performance optimization
- Cloud hosting (Heroku, Vercel, AWS)

---

## 🎓 Learning Resources

### Understanding the Code
- **server.js** — Main entry point, Express setup
- **geminiService.js** — All AI integration logic
- **app.js** — Frontend JavaScript
- **styles.css** — All UI styling

### Gemini API Documentation
https://ai.google.dev/tutorials/node_quickstart

### Express.js Guide
https://expressjs.com/en/starter/installing.html

### Multer (File Uploads)
https://github.com/expressjs/multer

---

## ✨ Next Steps

Once everything is working:

1. **Customize the UI**
   - Edit `public/css/styles.css`
   - Change colors, fonts, layout

2. **Add more locations**
   - Edit location dropdown in `public/index.html`

3. **Enhance AI prompts**
   - Modify prompts in `src/services/geminiService.js`

4. **Add features**
   - Implement ideas from README.md "Future Enhancements"

5. **Deploy to production**
   - See DEPLOYMENT.md (coming soon)

---

## 🆘 Still Need Help?

1. **Check server console** — Error messages are helpful
2. **Check browser console** — F12 → Console tab
3. **Review README.md** — Comprehensive documentation
4. **Check official docs:**
   - Gemini API: https://ai.google.dev/
   - Express: https://expressjs.com/
   - Node.js: https://nodejs.org/docs/

---

## ✅ You're All Set!

If you completed all steps and verification passed, you're ready to:
- Demo the application
- Present at the hackathon
- Develop new features
- Deploy to production

**Good luck with your hackathon! 🚀**

---

**Need a quick command reference?**

```bash
# Install dependencies
npm install

# Start server
npm start

# Stop server
Ctrl + C

# Clear uploads
rmdir /s /q uploads && mkdir uploads

# Check Node version
node --version

# Check npm version
npm --version
```

---

**Remember:** The most important step is configuring your Gemini API key in the `.env` file. Without it, AI features won't work!

**Happy coding! 🌱**
