# DBT Portal - Student Login Setup & Testing Guide

## Quick Setup

### Prerequisites
- Node.js (v14+)
- MongoDB (running locally or Docker)
- A web browser

### Step 1: Install Dependencies (Backend)
```powershell
cd 'C:\Users\Prakhar Chaudhary\OneDrive\Desktop\tech4transparency - Copy\DBT\backend'
npm install
```

### Step 2: Start MongoDB
If you don't have MongoDB running, you have two options:

**Option A: MongoDB Local Installation**
- Download from https://www.mongodb.com/try/download/community
- Install and run `mongod` (MongoDB daemon)

**Option B: MongoDB in Docker**
```powershell
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### Step 3: Seed Demo Data (Optional but Recommended)
This adds the test student with demo credentials:
```powershell
cd 'C:\Users\Prakhar Chaudhary\OneDrive\Desktop\tech4transparency - Copy\DBT\backend'
npm run seed
```

**Demo Student Credentials:**
- College ID: `2408410100057`
- Password: `97929048`
- Name: Shivam Upadhyay

### Step 4: Start Backend Server
```powershell
cd 'C:\Users\Prakhar Chaudhary\OneDrive\Desktop\tech4transparency - Copy\DBT\backend'
npm start
```

**Expected Output:**
```
Connected to MongoDB
Server running on port 4000
```

### Step 5: Access the Portal
Open your browser and go to:
```
http://localhost:4000
```

---

## End-to-End Student Login Flow

### Test Steps:

1. **Go to Home Page**
   - Visit `http://localhost:4000`
   - Scroll to "Select Your Role" section

2. **Click Student Card**
   - Find the "Student" card (🎓 emoji)
   - Click "Proceed →" button
   - You'll be redirected to `/student_login.html`

3. **Login with Demo Credentials**
   - The login page shows demo credentials in a blue info box:
     - College ID: `2408410100057`
     - Password: `97929048`
   - Enter these credentials:
     - College ID field: `2408410100057`
     - Password field: `97929048`
   - Click "Sign in" button

4. **Successful Login**
   - You'll see: ✓ Login successful! Welcome Shivam Upadhyay!
   - Auto-redirect to `/student-dashboard.html` (after alert closes)

5. **Student Dashboard**
   - Dashboard displays 6 sections in a 3-column grid:
     1. **DBT Status Card** - View DBT status with color indicators
     2. **Gamified Zone** - Quizzes, leaderboard, and badges
     3. **Raise Issue** - Submit DBT mismatch complaints
     4. Additional student management sections

6. **Verify AI Chatbot**
   - Scroll down on any page
   - Click "💬 AI Chat" button (floating in bottom-right)
   - Ask DBT-related questions:
     - ✓ "What is DBT?" → Gets proper answer
     - ✓ "How to register?" → Gets proper answer
     - ✗ "What is Python?" → Gets "Sorry, this answer is not found in this chatbot."

---

## Backend Endpoints Reference

### Authentication APIs
 
**Student Login**
```
POST /api/auth/login-student
Content-Type: application/json

Body:
{
  "studentId": "2408410100057",  // Can be College ID, Aadhaar, or Mobile
  "password": "97929048"
}

Response (Success):
{
  "ok": true,
  "token": "eyJhbGc...",
  "redirect": "/student-dashboard.html",
  "name": "Shivam Upadhyay"
}

Response (Error):
{
  "error": "Invalid credentials"
}
```

**Request OTP (Parent/Teacher/Volunteer/Official)**
```
POST /api/auth/request-otp
Body: { "identifier": "9000000001", "role": "parent" }
Response: { "ok":true, "sessionId": "...", "expiresAt": "..." }
```

**Verify OTP**
```
POST /api/auth/verify-otp
Body: { "sessionId": "...", "code": "123456", "rememberDevice": false }
Response: { "ok":true, "token": "...", "redirect": "/parent_dashboard.html" }
```

**Generate Captcha**
```
GET /api/auth/captcha
Response: { "captchaId": "...", "svg": "<svg>..." }
```

### Chatbot API

**Ask a Question**
```
POST /api/chatbot
Content-Type: application/json

Body:
{
  "question": "What is DBT?"
}

Response:
{
  "answer": "DBT (Direct Benefit Transfer) is a government program...",
  "link": null
}
```

---

## Database Models

### Student
```javascript
{
  name: String,
  collegeId: String (unique, optional),
  aadhaar: String (unique),
  password: String,
  fatherName: String,
  fatherAadhaar: String,
  mobile: String,
  linkedWithBank: Boolean,
  dbtEnabled: Boolean,
  schoolId: String
}
```

### OtpSession
```javascript
{
  sessionId: String (unique),
  identifier: String,
  role: String,
  code: String,
  attempts: Number (default: 0, max: 3),
  maxAttempts: Number,
  used: Boolean,
  createdAt: Date,
  expiresAt: Date,
  cooldownUntil: Date
}
```

---

## Security Features Implemented

1. **OTP System**
   - 5-minute expiry
   - Max 3 attempts
   - 15-minute cooldown after limit exceeded
   - SMS delivery (mock provider logs to console)

2. **Captcha**
   - SVG-based CAPTCHA after 1 failed OTP attempt
   - Session-based captcha tracking

3. **JWT Tokens**
   - 8-hour expiry
   - Role-based payload
   - Signed with `demo-secret` (set `JWT_SECRET` env var in production)

4. **Remember Device**
   - Optional checkbox on login
   - Token saved in localStorage
   - Can be extended with persistent device fingerprinting

5. **Rate Limiting**
   - Dependencies added (express-rate-limit ready to integrate)
   - Can be enabled on specific endpoints if needed

---

## Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Start MongoDB daemon or Docker container

### Port 4000 Already in Use
```
Error: listen EADDRINUSE: address already in use :::4000
```
**Solution:** Kill the process or use different port:
```powershell
# Find and kill process on port 4000
lsof -ti:4000 | xargs kill -9  # macOS/Linux
netstat -ano | findstr :4000   # Windows (find PID, then taskkill /PID <pid> /F)
```

### Student Not Found Error
**Solution:** Run `npm run seed` to populate demo data

### OTP Not Sending
**Solution:** This is expected! Backend logs OTP to console for demo:
```
SMS -> 9000000001: Your DBT OTP is 123456. It expires in 5 minutes.
```
Check backend console logs for the OTP code.

---

## Demo Use Cases

### 1. Student Login Flow
- College ID: `2408410100057`, Password: `97929048`
- Redirect: `/student-dashboard.html`

### 2. Add New Student (Manual MongoDB)
```javascript
db.students.insertOne({
  name: "Test Student",
  collegeId: "2408410100100",
  password: "password123",
  aadhaar: "999999999999",
})
```

### 3. Test OTP Flow
1. Go to `/parents_login.html`
2. Enter any mobile: `9000000001`
3. Click "Send OTP"
4. Check backend console for OTP code
5. Enter code in OTP field
6. Submit to get JWT token

### 4. AI Chatbot Q&A Examples
- "What is DBT?" ✓ Works
- "How to register?" ✓ Works
- "Contact support" ✓ Works
- "What is Python?" ✗ Returns "not found" message

---

## Environment Variables (Production)

```bash
# .env file
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/dbt_portal
JWT_SECRET=your-secret-key-here
PORT=4000
GOOGLE_API_KEY=optional-for-external-search
GOOGLE_CSE_ID=optional-for-external-search
```

---

## File Structure
```
DBT/
├── backend/
│   ├── app.js (Main server)
│   ├── package.json
│   ├── routes/
│   │   ├── auth.js (OTP + JWT + Captcha)
│   │   ├── students.js
│   │   └── ...
│   ├── models/
│   │   ├── Student.js (now with collegeId field)
│   │   ├── OtpSession.js
│   │   └── ...
│   ├── services/
│   │   └── smsProvider.js (mock SMS)
│   └── data/
│       └── dummyData.js (seeder with demo student)
└── frontend/
    ├── student_login.html (improved with demo credentials display)
    ├── student_dashboard.html (6 sections)
    ├── index.html (with chatbot widget)
    ├── css/
    │   └── login.css (modern responsive design)
    ├── js/
    │   └── role-login.js (enhanced student login handler)
    └── styles.css
```

---

## Success Checklist
- [x] Backend server starts without errors
- [x] MongoDB connection established
- [x] Demo student seeded (College ID 2408410100057)
- [x] Student login page displays demo credentials
- [x] Login with demo credentials succeeds
- [x] Redirects to student dashboard with 6 sections
- [x] AI Chatbot responds to DBT questions
- [x] "Not found" message for non-DBT questions
- [x] OTP system works for other roles
- [x] JWT token issued and saved in localStorage

---

## Next Steps (Optional Enhancements)

1. **Real SMS Gateway** - Replace mock SMS with Twilio/MSG91
2. **Database Persistence** - Store remember-device tokens
3. **Advanced NLP** - Use ML for fuzzy question matching
4. **User Registration** - Add self-registration flow
5. **Admin Dashboard** - Manage students and view logs
6. **Email Notifications** - Send status updates to registered emails
7. **Mobile App** - React Native/Flutter versions

---

**Questions?** Check backend logs: `console.log()` statements throughout
**Need Help?** Visit `/contact.html` on the portal for support options
