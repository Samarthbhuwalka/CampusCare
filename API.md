# CampusCare — API Documentation

Complete REST API reference for CampusCare backend endpoints.

---

## 📡 Base URL

```
http://localhost:3000/api
```

---

## 🔐 Authentication

**Current Version:** No authentication required (MVP)

**Production:** Add JWT tokens or API keys

---

## 📋 Endpoints

### 1. Issues Management

#### GET `/api/issues`

Get all issues with optional filtering.

**Query Parameters:**
| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `status` | string | Filter by status | `Pending`, `In Progress`, `Resolved` |
| `priority` | string | Filter by priority | `Low`, `Medium`, `High`, `Critical` |
| `category` | string | Filter by category | `Plumbing`, `Electrical`, etc. |
| `search` | string | Search in title/description/location | `water leak` |

**Example Request:**
```bash
GET /api/issues?status=Pending&priority=High
```

**Success Response (200):**
```json
{
  "success": true,
  "issues": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Water Leakage Near Hostel Entrance",
      "category": "Plumbing",
      "description": "Continuous water leakage from overhead pipe...",
      "priority": "High",
      "department": "Maintenance - Plumbing",
      "recommended_action": "Inspect and repair the damaged tap...",
      "reason": "Water leakage causes wastage...",
      "location": "Boys Hostel - Block A",
      "status": "Pending",
      "imagePath": "/uploads/1234567890_image.jpg",
      "reportedBy": "John Doe",
      "reportedAt": "2026-12-03T10:30:00Z"
    }
  ],
  "count": 1
}
```

---

#### GET `/api/issues/stats`

Get issue statistics for dashboard.

**Example Request:**
```bash
GET /api/issues/stats
```

**Success Response (200):**
```json
{
  "success": true,
  "stats": {
    "total": 10,
    "pending": 4,
    "inProgress": 3,
    "resolved": 3,
    "highPriority": 5,
    "categories": {
      "Plumbing": 3,
      "Electrical": 2,
      "Furniture": 2,
      "Sanitation": 2,
      "Infrastructure": 1
    },
    "recentIssues": [
      {
        "id": "...",
        "title": "...",
        ...
      }
    ]
  }
}
```

---

#### GET `/api/issues/:id`

Get a single issue by ID.

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | string | Issue UUID |

**Example Request:**
```bash
GET /api/issues/550e8400-e29b-41d4-a716-446655440000
```

**Success Response (200):**
```json
{
  "success": true,
  "issue": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Water Leakage Near Hostel Entrance",
    ...
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "error": "Issue not found"
}
```

---

#### POST `/api/issues`

Create a new issue.

**Request Body:**
```json
{
  "title": "Water Leakage Near Hostel Entrance",
  "category": "Plumbing",
  "description": "Continuous water leakage from overhead pipe...",
  "priority": "High",
  "department": "Maintenance - Plumbing",
  "recommended_action": "Inspect and repair...",
  "reason": "Water leakage causes wastage...",
  "location": "Boys Hostel - Block A",
  "imagePath": "/uploads/1234567890_image.jpg",
  "reportedBy": "John Doe"
}
```

**Required Fields:**
- `title`
- `category`
- `description`
- `location`

**Optional Fields:**
- `priority` (default: "Medium")
- `department` (default: "General Maintenance")
- `recommended_action`
- `reason`
- `imagePath`
- `reportedBy` (default: "Anonymous")

**Success Response (201):**
```json
{
  "success": true,
  "issue": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Water Leakage Near Hostel Entrance",
    "status": "Pending",
    "reportedAt": "2026-12-03T10:30:00Z",
    ...
  },
  "message": "Issue reported successfully"
}
```

**Error Response (400):**
```json
{
  "success": false,
  "error": "Missing required fields: title, category, description, location"
}
```

---

#### PATCH `/api/issues/:id`

Update an existing issue (typically status changes).

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | string | Issue UUID |

**Request Body:**
```json
{
  "status": "In Progress",
  "priority": "Critical",
  "notes": "Team assigned to this issue"
}
```

**Allowed Fields:**
- `status` — "Pending", "In Progress", "Resolved"
- `priority` — "Low", "Medium", "High", "Critical"
- `notes` — Additional notes

**Success Response (200):**
```json
{
  "success": true,
  "issue": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "status": "In Progress",
    ...
  },
  "message": "Issue updated successfully"
}
```

**Error Response (404):**
```json
{
  "success": false,
  "error": "Issue not found"
}
```

---

#### POST `/api/issues/:id/resolve`

Mark issue as resolved with resolution evidence.

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | string | Issue UUID |

**Request Type:** `multipart/form-data`

**Form Data:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `resolutionImage` | File | No | After-repair photo |
| `resolutionNotes` | string | No | Resolution notes |

**Example Request (using cURL):**
```bash
curl -X POST http://localhost:3000/api/issues/550e8400.../resolve \
  -F "resolutionImage=@resolved.jpg" \
  -F "resolutionNotes=Fixed by maintenance team"
```

**Success Response (200):**
```json
{
  "success": true,
  "issue": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "status": "Resolved",
    "resolutionImagePath": "/uploads/1234567891_resolved.jpg",
    "resolvedAt": "2026-12-03T15:30:00Z",
    ...
  },
  "message": "Issue marked as resolved"
}
```

---

#### DELETE `/api/issues/:id`

Delete an issue (admin only - no auth yet).

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | string | Issue UUID |

**Success Response (200):**
```json
{
  "success": true,
  "message": "Issue deleted successfully"
}
```

---

### 2. AI Analysis

#### POST `/api/analyze`

Analyze an uploaded image using Google Gemini AI.

**Request Type:** `multipart/form-data`

**Form Data:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `image` | File | Yes | Image to analyze (JPEG, PNG, WebP) |
| `description` | string | No | Optional user description |

**File Constraints:**
- Max size: 10MB
- Allowed types: `image/jpeg`, `image/png`, `image/gif`, `image/webp`

**Example Request (using cURL):**
```bash
curl -X POST http://localhost:3000/api/analyze \
  -F "image=@broken_chair.jpg" \
  -F "description=Broken chair in Room 304"
```

**Success Response (200):**
```json
{
  "success": true,
  "analysis": {
    "title": "Broken Classroom Chair in Room 304",
    "category": "Furniture",
    "description": "Wooden chair with broken backrest. The chair is unusable and potentially dangerous.",
    "priority": "Medium",
    "department": "Infrastructure",
    "recommended_action": "Remove damaged chair immediately and replace with new furniture.",
    "reason": "Broken furniture poses injury risk to students."
  },
  "imagePath": "/uploads/1234567890_broken_chair.jpg"
}
```

**Error Responses:**

**400 — No image uploaded:**
```json
{
  "success": false,
  "error": "No image file uploaded"
}
```

**400 — Invalid file type:**
```json
{
  "success": false,
  "error": "Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed."
}
```

**503 — API not configured:**
```json
{
  "success": false,
  "error": "AI service is not configured. Please add your Gemini API key to the .env file."
}
```

**500 — Analysis failed:**
```json
{
  "success": false,
  "error": "AI analysis failed: Invalid API key"
}
```

---

### 3. AI Chat Assistant

#### POST `/api/chat`

Send a message to the AI assistant.

**Request Body:**
```json
{
  "message": "Which issues are most urgent?"
}
```

**Required Fields:**
- `message` — User's question (max 500 characters)

**Example Request:**
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "How many water leakage issues are pending?"}'
```

**Success Response (200):**
```json
{
  "success": true,
  "response": "Based on current campus data, there is 1 water leakage issue pending. It's located at Boys Hostel - Block A with High priority. The issue involves continuous water leakage from an overhead pipe near the main entrance. Immediate action is recommended to prevent water wastage and safety hazards."
}
```

**Error Responses:**

**400 — Empty message:**
```json
{
  "success": false,
  "error": "Message is required"
}
```

**503 — API not configured:**
```json
{
  "success": false,
  "error": "AI service is not configured. Please add your Gemini API key to the .env file."
}
```

**500 — Chat failed:**
```json
{
  "success": false,
  "error": "AI assistant error: Quota exceeded"
}
```

---

## 🔄 Response Format

All API responses follow this structure:

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional success message"
}
```

### Error Response
```json
{
  "success": false,
  "error": "Human-readable error message"
}
```

---

## 📊 HTTP Status Codes

| Code | Meaning | Usage |
|------|---------|-------|
| 200 | OK | Successful GET/PATCH/DELETE |
| 201 | Created | Successful POST (new resource) |
| 400 | Bad Request | Missing/invalid parameters |
| 404 | Not Found | Resource doesn't exist |
| 500 | Internal Server Error | Unexpected server error |
| 503 | Service Unavailable | API not configured |

---

## 🧪 Testing with cURL

### Get all issues
```bash
curl http://localhost:3000/api/issues
```

### Get issues with filters
```bash
curl "http://localhost:3000/api/issues?status=Pending&priority=High"
```

### Get statistics
```bash
curl http://localhost:3000/api/issues/stats
```

### Create new issue
```bash
curl -X POST http://localhost:3000/api/issues \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Issue",
    "category": "Other",
    "description": "This is a test issue",
    "location": "Test Location"
  }'
```

### Update issue status
```bash
curl -X PATCH http://localhost:3000/api/issues/YOUR_ISSUE_ID \
  -H "Content-Type: application/json" \
  -d '{"status": "In Progress"}'
```

### Analyze image
```bash
curl -X POST http://localhost:3000/api/analyze \
  -F "image=@test_image.jpg" \
  -F "description=Test description"
```

### Chat with AI
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "What issues need attention?"}'
```

---

## 🧰 Testing with Postman

### Import Collection

Create a Postman collection with these requests:

**Collection: CampusCare API**

1. **Get All Issues**
   - Method: GET
   - URL: `{{base_url}}/issues`

2. **Get Issue Stats**
   - Method: GET
   - URL: `{{base_url}}/issues/stats`

3. **Create Issue**
   - Method: POST
   - URL: `{{base_url}}/issues`
   - Body: raw JSON

4. **Update Issue**
   - Method: PATCH
   - URL: `{{base_url}}/issues/{{issue_id}}`
   - Body: raw JSON

5. **Analyze Image**
   - Method: POST
   - URL: `{{base_url}}/analyze`
   - Body: form-data

6. **Chat**
   - Method: POST
   - URL: `{{base_url}}/chat`
   - Body: raw JSON

**Environment Variables:**
- `base_url`: `http://localhost:3000/api`
- `issue_id`: (set after creating an issue)

---

## 🔐 Rate Limiting

**Current:** No rate limiting (MVP)

**Production Recommendations:**
- Limit AI analysis: 10 requests/minute per IP
- Limit chat: 20 messages/minute per user
- Limit issue creation: 50 issues/hour per user

**Implementation:** Use `express-rate-limit` package

---

## 🚀 API Optimization

### Current Performance
- Average response time: < 500ms (non-AI endpoints)
- AI analysis: 3-10 seconds (depends on Gemini API)
- Chat response: 2-5 seconds

### Production Improvements
1. **Caching**
   - Cache issue stats (60 seconds)
   - Cache category distribution
   - Use Redis for session storage

2. **Database Indexing**
   - Index on `status`, `priority`, `category`
   - Full-text search on title/description

3. **Image Optimization**
   - Compress uploads automatically
   - Generate thumbnails
   - Use CDN for serving images

4. **API Response**
   - Paginate large responses
   - Add field filtering (`?fields=id,title`)
   - Compress JSON with gzip

---

## 🛡️ Security Considerations

### Current (MVP)
- ✅ File type validation
- ✅ File size limits
- ✅ API key stored in .env
- ✅ Input sanitization

### Production Additions
- [ ] Authentication (JWT tokens)
- [ ] Authorization (role-based access)
- [ ] Rate limiting
- [ ] Request validation (Joi/Yup)
- [ ] CORS configuration
- [ ] HTTPS only
- [ ] CSRF protection
- [ ] SQL injection prevention (use ORM)
- [ ] XSS protection
- [ ] Request logging

---

## 📝 Change Log

### Version 1.0.0 (December 2026)
- Initial MVP release
- Basic CRUD operations
- Google Gemini AI integration
- File upload support
- Chat assistant

---

## 🤝 Contributing

When adding new endpoints:

1. Follow RESTful conventions
2. Use consistent response format
3. Add proper error handling
4. Document in this file
5. Add to Postman collection
6. Write tests (future)

---

## 📞 Support

For API questions or issues:
- Check server console for errors
- Verify request format matches docs
- Test with cURL before code integration
- Review `server.js` and route files

---

## 🔮 Future API Enhancements

Planned for v2.0:

- [ ] WebSocket support for real-time updates
- [ ] Bulk operations (upload multiple images)
- [ ] Export endpoints (PDF reports)
- [ ] Email notification triggers
- [ ] Maintenance staff assignment
- [ ] Issue history/audit log
- [ ] Advanced search with filters
- [ ] GraphQL API option

---

**API Version:** 1.0.0  
**Last Updated:** December 3, 2026  
**Base URL:** `http://localhost:3000/api`

---

**Happy coding! 🚀**
