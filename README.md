# CampusCare — AI-Powered Campus Issue Intelligence Platform

**Tagline:** See It. Report It. Resolve It.

![CampusCare Banner](https://img.shields.io/badge/Powered%20by-Google%20Gemini%20AI-4285f4?style=for-the-badge&logo=google)
![MLH Hackathon](https://img.shields.io/badge/MLH-Hackathon%20Project-fbbf24?style=for-the-badge)

## 🌟 Overview

CampusCare transforms campus maintenance management through AI-powered visual intelligence. Students and staff can photograph campus issues, and Google Gemini AI automatically analyzes the problem, categorizes it, assesses priority, and generates actionable maintenance reports.

**Built for the MLH Hackathon "Best Use of Google Gemini API" category.**

---

## 🎯 Key Features

### 1. **AI-Powered Issue Analysis**
- Upload photos of campus problems (broken furniture, water leaks, sanitation issues, etc.)
- Gemini AI automatically:
  - Identifies the visible problem
  - Categorizes the issue (Plumbing, Electrical, Furniture, etc.)
  - Assesses urgency (Low, Medium, High, Critical)
  - Suggests responsible department
  - Recommends corrective action
  - Provides reasoning

### 2. **Intelligent Dashboard**
- Real-time statistics on campus issues
- Issue category distribution
- Recent reports overview
- Priority-based tracking

### 3. **Comprehensive Issue Management**
- Search and filter issues by status, priority, category
- Track issue lifecycle: Pending → In Progress → Resolved
- View detailed issue information
- Update issue status

### 4. **Resolution Verification**
- Upload before-and-after photos
- Visual evidence of completed repairs
- Side-by-side comparison
- Track resolution timeline

### 5. **AI Campus Assistant**
- Powered by Gemini AI
- Ask questions about campus issues using natural language
- Data-grounded responses (not generic chatbot)
- Real-time insights and recommendations

### 6. **Premium UI/UX**
- Modern SaaS-style dashboard
- Dark navy theme with emerald green accents
- Glassmorphism effects
- Smooth animations
- Fully responsive design

---

## 🛠️ Technology Stack

### Backend
- **Node.js** — JavaScript runtime
- **Express.js** — Web framework
- **Google Gemini API** — AI image analysis and chat
- **Multer** — File upload handling
- **dotenv** — Environment configuration

### Frontend
- **HTML5** — Semantic markup
- **CSS3** — Custom styling with glassmorphism
- **Vanilla JavaScript** — No frameworks, clean and fast
- **Font Awesome** — Icon library
- **Google Fonts (Inter)** — Typography

### Storage
- **JSON file storage** — Lightweight persistent data for MVP
- Easily upgradable to MongoDB/PostgreSQL

---

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- npm (v8 or higher)
- Google Gemini API key ([Get one here](https://aistudio.google.com/app/apikey))

### Step 1: Clone or Extract
```bash
cd e:\CampusCare
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Environment Variables
Create a `.env` file in the root directory:

```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
PORT=3000
NODE_ENV=development
```

**Important:** Replace `your_actual_gemini_api_key_here` with your real API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

### Step 4: Start the Server
```bash
npm start
```

### Step 5: Open in Browser
Navigate to: **http://localhost:3000**

---

## 🚀 Usage Guide

### 1. Report a Campus Issue

1. Navigate to **"Report Issue"** from the sidebar
2. Upload a photo (drag-and-drop or click to browse)
3. Optionally add a brief description
4. Select the campus location
5. Click **"Analyze with Gemini AI"**
6. Review the AI-generated report
7. Click **"Confirm & Submit Report"**

### 2. View All Issues

1. Navigate to **"All Issues"**
2. Use search and filters to find specific issues
3. Click on any issue card to view full details
4. Update status directly from the detail modal

### 3. Track Resolutions

1. Navigate to **"Resolution Hub"**
2. Select an issue from the pending list
3. Upload an "after repair" photo
4. Mark the issue as resolved

### 4. Ask the AI Assistant

1. Navigate to **"AI Assistant"**
2. Type questions like:
   - "Which issues are most urgent?"
   - "How many water leakage problems are pending?"
   - "What should maintenance prioritize this week?"
3. Get data-grounded answers from Gemini AI

---

## 📊 Demo Data

The application includes 4 pre-populated demo issues to showcase functionality:

- Water leakage (High Priority, Resolved)
- Broken classroom chair (Medium Priority, In Progress)
- Overflowing dustbin (High Priority, Pending)
- Damaged pathway (Medium Priority, Pending)

These are marked with `demo: true` and can be safely deleted.

---

## 🏗️ Project Structure

```
CampusCare/
├── data/
│   └── issues.json              # Issue data storage
├── public/
│   ├── css/
│   │   └── styles.css           # Complete UI styles
│   ├── js/
│   │   └── app.js               # Frontend logic
│   └── index.html               # Main HTML file
├── src/
│   ├── middleware/
│   │   └── upload.js            # File upload middleware
│   ├── routes/
│   │   ├── analyze.js           # AI analysis endpoint
│   │   ├── chat.js              # AI chat endpoint
│   │   └── issues.js            # Issue CRUD endpoints
│   └── services/
│       ├── dataService.js       # Data persistence
│       └── geminiService.js     # Gemini AI integration
├── uploads/                     # Uploaded images directory
├── .env                         # Environment variables
├── .gitignore                   # Git ignore rules
├── package.json                 # Dependencies
├── server.js                    # Main server entry
└── README.md                    # This file
```

---

## 🔐 Security Considerations

### Current Implementation (MVP)
- API key stored in `.env` (never committed to git)
- File type validation for uploads
- File size limits (10MB max)
- Server-side error handling
- Input sanitization

### Production Recommendations
- Add user authentication (JWT/OAuth)
- Implement role-based access control (Student, Admin, Maintenance Staff)
- Use cloud storage (AWS S3, Cloudinary) for images
- Add rate limiting
- Use a proper database (MongoDB, PostgreSQL)
- Enable HTTPS
- Add CSRF protection
- Implement API request logging

---

## 🧪 Testing

### Manual Testing Checklist

**Image Upload & Analysis**
- [ ] Upload valid image formats (JPEG, PNG, WebP)
- [ ] Reject invalid file types
- [ ] Reject files > 10MB
- [ ] AI analysis completes successfully
- [ ] Analysis result displays correctly

**Issue Management**
- [ ] Submit analyzed report
- [ ] View all issues
- [ ] Filter by status/priority/category
- [ ] Search by keywords
- [ ] Update issue status
- [ ] View issue details modal

**Resolution Tracking**
- [ ] Upload resolution photo
- [ ] View before/after comparison
- [ ] Mark issue as resolved

**AI Assistant**
- [ ] Send chat messages
- [ ] Receive contextual responses
- [ ] Use suggested questions

**UI/UX**
- [ ] Responsive on mobile
- [ ] Smooth animations
- [ ] Toast notifications work
- [ ] Navigation functions correctly

---

## 🎨 Design Philosophy

CampusCare uses a **premium SaaS design language**:

- **Dark navy background** — Professional, reduces eye strain
- **Emerald green accents** — Represents growth and solutions
- **Glassmorphism** — Modern, depth, premium feel
- **Smooth animations** — Polished user experience
- **Inter font family** — Clean, professional typography
- **Rounded corners** — Friendly, approachable
- **Generous white space** — Focus on content

---

## 🚧 Known Limitations (MVP)

1. **Data Storage**: Uses JSON file (not production-ready)
2. **No Authentication**: Anyone can submit/update issues
3. **No Role Management**: No distinction between students and admin
4. **No Email Notifications**: Issues don't trigger alerts
5. **Limited Error Recovery**: Some edge cases may not be handled
6. **No Image Optimization**: Large images stored as-is

**These are intentional for hackathon speed — all can be addressed in production.**

---

## 🔮 Future Enhancements

- [ ] User authentication & authorization
- [ ] Email/SMS notifications
- [ ] Mobile app (React Native)
- [ ] Location-based filtering (map view)
- [ ] Analytics dashboard for administrators
- [] Maintenance staff assignment workflow
- [ ] Issue escalation system
- [ ] Multi-language support
- [ ] Dark/light theme toggle
- [ ] Export reports to PDF
- [ ] Integration with university facility management systems

---

## 🤝 Contributing

This is a hackathon project, but contributions are welcome!

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

MIT License — Free to use, modify, and distribute.

---

## 👥 Team

Built for the MLH Hackathon "Best Use of Google Gemini API" category.

---

## 🙏 Acknowledgments

- **Google Gemini AI** — For powerful multimodal AI capabilities
- **Major League Hacking (MLH)** — For organizing amazing hackathons
- **Font Awesome** — For beautiful icons
- **Google Fonts** — For the Inter typeface

---

## 📞 Support

If you encounter any issues:

1. Check that your Gemini API key is correctly configured in `.env`
2. Ensure all dependencies are installed (`npm install`)
3. Check the server console for error messages
4. Verify Node.js version (v16+)

For questions or issues, open a GitHub issue.

---

## 🎓 Educational Value

CampusCare demonstrates:

- **AI Integration**: Real-world use of Google Gemini API
- **Multimodal AI**: Vision + Language understanding
- **Full-stack Development**: Complete web application
- **Modern UI/UX**: Premium design implementation
- **RESTful API Design**: Clean backend architecture
- **File Upload Handling**: Secure image processing
- **State Management**: Frontend application logic
- **Responsive Design**: Mobile-first approach

Perfect for students learning modern web development with AI integration.

---

## 🏆 Hackathon Pitch

**Problem:** Campus maintenance requests are slow, unstructured, and hard to prioritize.

**Solution:** CampusCare uses Google Gemini AI to automatically analyze issue photos, categorize problems, and generate structured maintenance reports — making campus upkeep faster and smarter.

**Impact:** Reduces reporting time from minutes to seconds. Improves maintenance response time. Creates transparency in campus upkeep.

**Tech Highlight:** Demonstrates meaningful multimodal AI usage (not just a chatbot) with real-world value.

---

**Built with ❤️ and Google Gemini AI**

**See It. Report It. Resolve It. 🌱**
