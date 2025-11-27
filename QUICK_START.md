# Quick Start Guide - DBT Portal with Student Login

## Complete Setup Steps (Windows PowerShell)

### Prerequisites
- **Node.js** installed (`node --version` should work)
- **MongoDB** running locally or accessible at `mongodb://127.0.0.1:27017`
  - **Option 1:** Install MongoDB Desktop locally
  - **Option 2:** Run MongoDB in Docker: `docker run -d -p 27017:27017 mongo`
  - **Option 3:** Use MongoDB Atlas (cloud)

### Step 1: Verify Dependencies

Open PowerShell in the project folder:

```powershell
cd "C:\Users\Prakhar Chaudhary\OneDrive\Desktop\tech4transparency - Copy\DBT"

# Check Node.js
node --version  # Should show v14.0.0 or higher

# Check npm
npm --version   # Should show 6.0.0 or higher
```

### Step 2: Install Backend Dependencies

```powershell
cd backend

# Install all required packages
npm install

# Verify key packages
npm list | findstr "express mongoose cors jsonwebtoken bcryptjs svg-captcha"

# Expected output: Should show all packages installed
```

### Step 3: Seed Demo Data

```powershell
# Still in backend folder
# This creates MongoDB database and adds the demo student
npm run seed

# Expected output:
# ✓ Connected to MongoDB
# ✓ Seeded demo data
```

**Demo Student Created:**
- Name: Shivam Sharma
- College ID: `2408410100057`
- Password: `97929048`
- Aadhaar: `111122223333`

### Step 4: Start Backend Server

```powershell
# Still in backend folder
npm start

# Expected output:
# ✓ Server running on http://localhost:4000
# ✓ Frontend available at http://localhost:4000
# ✓ API endpoints: http://localhost:4000/api/auth, /api/chatbot, etc.
```

**Keep this terminal open** - Backend must be running for frontend to work.

### Step 5: Start Frontend Server (NEW TERMINAL)

Open a **new PowerShell window** (keep backend running):

```powershell
cd "C:\Users\Prakhar Chaudhary\OneDrive\Desktop\tech4transparency - Copy\DBT\frontend"

# Option 1: Using Python (if installed)
python -m http.server 3000
# Expected: Serving HTTP on 0.0.0.0 port 3000

# Option 2: Using Node.js http-server
npx http-server -p 3000

# Option 3: Using Five Server (VS Code extension)
# - Install extension "Five Server" in VS Code
# - Right-click frontend/index.html
# - Select "Open with Five Server"
```

The frontend should now be available at: **http://localhost:3000**

### Step 6: Test Student Login

1. Open browser: **http://localhost:3000**
2. Click on **Student** role card
3. You'll see the login page with demo credentials displayed in a blue box
4. Enter:
   - **College ID:** `2408410100057`
   - **Password:** `97929048`
5. Click **Sign in**
6. Expected result:
   - ✅ Alert: "Login successful! Welcome Shivam Sharma!"
   - ✅ Redirects to `student_dashboard.html` with 6 sections

### Step 7: Test AI Chatbot

1. From home page (http://localhost:3000), scroll to bottom
2. Look for 💬 **AI Chat** button
3. Ask DBT questions:
   - "What is DBT?" → Gets proper answer
   - "How to register?" → Gets registration info
   - "What is Python?" → Returns "Sorry, this answer is not found in this chatbot."

## Troubleshooting

### Problem: `Cannot GET /` on localhost:4000

**Solution:**
- Ensure backend is running: `npm start` in backend folder
- Check that port 4000 is not in use:
  ```powershell
  netstat -ano | findstr :4000
  ```
- Kill the process if needed:
  ```powershell
  taskkill /PID <PID> /F
  ```

### Problem: "Network error: Unexpected token '<'"

**Cause:** Frontend on localhost:3000 cannot reach backend on localhost:4000

**Solution:**
1. Verify backend is running on port 4000
2. Check browser console (F12 → Console tab) for actual error
3. Ensure CORS is not being blocked:
   - Backend should log: `✓ Server running on http://localhost:4000`
4. Try accessing backend directly: http://localhost:4000
   - Should show index.html page (served from frontend)

### Problem: MongoDB connection error

**Cause:** MongoDB not running or wrong connection string

**Solution:**
```powershell
# Start MongoDB
# Windows: Use MongoDB Services or start mongod manually
# Or use Docker:
docker run -d -p 27017:27017 mongo

# Test connection
# Try seeding again
npm run seed
```

### Problem: "Student not found" on login

**Cause:** Demo data not seeded to MongoDB

**Solution:**
```powershell
cd backend
npm run seed  # Re-run seeding
npm start     # Restart server
```

## API Endpoints (for reference)

All endpoints available at `http://localhost:4000`:

### Authentication
- `POST /api/auth/login-student` - Student password login
  - Body: `{ studentId, password }`
  - Response: `{ ok, token, redirect, name }`

- `POST /api/auth/request-otp` - Request OTP for other roles
  - Body: `{ identifier, role }`
  - Response: `{ ok, sessionId, expiresAt }`

- `POST /api/auth/verify-otp` - Verify OTP
  - Body: `{ sessionId, code, rememberDevice }`
  - Response: `{ ok, token, redirect }`

### Chatbot
- `POST /api/chatbot` - Ask DBT questions
  - Body: `{ question }`
  - Response: `{ answer, link }`

## Project Structure

```
DBT/
├── backend/
│   ├── app.js                 ← Main Express server
│   ├── package.json
│   ├── routes/auth.js         ← All auth endpoints
│   ├── models/
│   │   ├── Student.js         ← Has collegeId field
│   │   └── OtpSession.js      ← For OTP tracking
│   ├── services/smsProvider.js
│   └── data/dummyData.js      ← Seeding script
│
└── frontend/
    ├── student_login.html     ← Student password login
    ├── student_dashboard.html ← 6-section dashboard
    ├── index.html             ← Home with role cards
    ├── css/login.css          ← Modern login UI
    ├── js/role-login.js       ← Frontend auth handler
    └── styles.css
```

## Success Checklist

- [ ] MongoDB running and accessible
- [ ] Backend dependencies installed (`npm install` in backend)
- [ ] Demo student seeded (`npm run seed`)
- [ ] Backend server running (`npm start`)
- [ ] Frontend server running (http-server, Five Server, or Python)
- [ ] Frontend accessible at http://localhost:3000
- [ ] Can see Student card on home page
- [ ] Can click Student card and see login form
- [ ] Demo credentials displayed in blue box
- [ ] Login with College ID 2408410100057 and Password 97929048
- [ ] Login successful message appears
- [ ] Redirects to student_dashboard.html
- [ ] Dashboard shows 6 sections
- [ ] Can chat with AI about DBT topics

## Need Help?

**Check Backend Console:**
```powershell
# Backend terminal should show:
# ✓ Connected to MongoDB
# ✓ Server running on http://localhost:4000
# ✓ Frontend available at http://localhost:4000
# ✓ API endpoints: http://localhost:4000/api/auth, /api/chatbot, etc.
```

**Check Browser Console:**
- Press `F12` in browser
- Go to **Console** tab
- Look for error messages
- Check **Network** tab to see API calls

**Check MongoDB:**
```powershell
# Verify data was seeded
# Use MongoDB Compass or command line:
mongo
> use dbt_portal_demo
> db.students.find({ collegeId: "2408410100057" })
# Should show the Shivam Sharma student record
```

---

**All set! Follow the steps above to get the student login working end-to-end.** 🎉
