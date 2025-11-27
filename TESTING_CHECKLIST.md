# ✅ DBT Portal - Complete Checklist & Verification

## Pre-Launch Checklist

### Environment Setup
- [ ] Node.js installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] MongoDB installed or Docker running (`mongodb://127.0.0.1:27017` accessible)
- [ ] Code editor (VS Code, Sublime, etc.) open with DBT folder

### Backend Setup
- [ ] Navigate to `DBT/backend` folder
- [ ] Run `npm install` successfully (no errors)
- [ ] Verify key packages:
  ```
  express, mongoose, cors, jsonwebtoken, bcryptjs, 
  svg-captcha, express-rate-limit, uuid, body-parser
  ```
- [ ] Check `backend/package.json` has `scripts.start` and `scripts.seed`
- [ ] Verify `backend/app.js` exists and has CORS configured
- [ ] Verify `backend/routes/auth.js` has login-student endpoint
- [ ] Verify `backend/models/Student.js` has collegeId field
- [ ] Verify `backend/data/dummyData.js` creates demo student

### Database Setup
- [ ] MongoDB service running
  - [ ] Windows: Check Services app or run `mongod` in terminal
  - [ ] Docker: Run `docker run -d -p 27017:27017 mongo`
- [ ] Run `npm run seed` from backend folder
  - [ ] Expected output: "Connected to MongoDB" + "Seeded demo data"
  - [ ] No errors shown

### Backend Verification
- [ ] Run `npm start` from backend folder
  - [ ] Expected console output:
    ```
    ✓ Connected to MongoDB
    ✓ Server running on http://localhost:4000
    ✓ Frontend available at http://localhost:4000
    ✓ API endpoints: http://localhost:4000/api/auth, /api/chatbot, etc.
    ```
  - [ ] No errors after startup messages
- [ ] Test backend directly: Open http://localhost:4000 in browser
  - [ ] Should see index.html page (HTML served, not "Cannot GET /")
  - [ ] No error messages

### Frontend Verification
- [ ] Navigate to `DBT/frontend` folder
- [ ] Start frontend server:
  ```powershell
  # Option 1: Python
  python -m http.server 3000
  
  # Option 2: npm http-server
  npx http-server -p 3000
  
  # Option 3: Five Server (VS Code)
  # Right-click frontend/index.html → Open with Five Server
  ```
- [ ] Expected: Frontend running on http://localhost:3000
- [ ] Verify critical files exist:
  - [ ] `frontend/index.html` (home page)
  - [ ] `frontend/student_login.html` (login page)
  - [ ] `frontend/student_dashboard.html` (dashboard)
  - [ ] `frontend/js/role-login.js` (auth handler)
  - [ ] `frontend/css/login.css` (modern UI)

## Step-by-Step Login Test

### 1. Access Home Page
- [ ] Open http://localhost:3000 in browser
- [ ] Homepage loads without errors
- [ ] 7 role cards visible (Student, Parent, Teacher, Volunteer, BEO, DEO, State DBT)
- [ ] All cards have smooth hover animations

### 2. Navigate to Student Login
- [ ] Click **Student** role card
- [ ] Page redirects to http://localhost:3000/student_login.html
- [ ] Page loads without errors
- [ ] Verify UI elements:
  - [ ] Left panel (brand/info) visible
  - [ ] Right panel (form) visible
  - [ ] Blue demo credentials box showing:
    - [ ] Text: "Demo Credentials:"
    - [ ] College ID: `2408410100057`
    - [ ] Password: `97929048`
  - [ ] Form fields visible:
    - [ ] College ID input
    - [ ] Password input
    - [ ] Sign in button
    - [ ] Forgot password link
    - [ ] How to get account link

### 3. Fill Demo Credentials
- [ ] Click College ID field
- [ ] Enter: `2408410100057`
- [ ] Click Password field
- [ ] Enter: `97929048`
- [ ] Verify inputs accepted (no validation errors)

### 4. Submit Login Form
- [ ] Click **Sign in** button
- [ ] **Expected behavior** (success path):
  - [ ] Success alert appears: "✓ Login successful! Welcome Shivam Sharma!"
  - [ ] Alert auto-closes or user dismisses it
  - [ ] Page redirects to http://localhost:3000/student_dashboard.html
  - [ ] Dashboard loads
  - [ ] **Continue to Step 5**

- [ ] **If error occurs** (troubleshooting path):
  - [ ] Check browser console (F12 → Console):
    - [ ] Copy error message
    - [ ] Go to **Troubleshooting** section below
  - [ ] Check backend console:
    - [ ] Should show incoming request logs
    - [ ] Check for MongoDB connection errors
    - [ ] Check for API route errors

### 5. Verify Dashboard
- [ ] Dashboard fully loaded
- [ ] 6 sections visible in 3-column grid:
  - [ ] **Section 1**: DBT Status Card
    - [ ] Icon: 📊
    - [ ] Title: "Check DBT Status"
    - [ ] Description visible
    - [ ] Clickable card
  
  - [ ] **Section 2**: Gamified Zone
    - [ ] Icon: 🎮
    - [ ] Title: "Gamified Zone"
    - [ ] Description visible
    - [ ] Clickable card
  
  - [ ] **Section 3**: Raise Issue
    - [ ] Icon: 📝
    - [ ] Title: "Raise Issue"
    - [ ] Description visible
    - [ ] Clickable card
  
  - [ ] **Sections 4-6**: Additional sections
    - [ ] All visible and styled consistently
    - [ ] Hover animations working

- [ ] Responsive design (try resizing browser):
  - [ ] On desktop (>1200px): 3-column grid
  - [ ] On tablet (800px-1200px): 2-column grid
  - [ ] On mobile (<800px): 1-column grid
  - [ ] No text overflow or layout breaks

### 6. Check Browser Storage
- [ ] Open browser DevTools (F12)
- [ ] Go to **Application** tab
- [ ] Check **localStorage**:
  - [ ] Key: `token` (JWT token visible)
  - [ ] Key: `studentName` (value: "Shivam Sharma")
  - [ ] Key: `studentId` (value: "2408410100057")

### 7. Test Navigation
- [ ] From dashboard, click one of the 6 cards
- [ ] Page navigates (or modal opens, depending on implementation)
- [ ] No errors in console

## Chatbot Testing

### 1. Access Chatbot
- [ ] Go back to http://localhost:3000 (home page)
- [ ] Scroll to bottom of page
- [ ] Locate 💬 **AI Chat** button/section
- [ ] Click to open chatbot

### 2. Test DBT Question (Supported)
- [ ] Type question: "What is DBT?"
- [ ] Press Enter or click Send
- [ ] **Expected response**: Chatbot returns proper definition
  - Example: "DBT (Direct Benefit Transfer) is a government program..."
  - [ ] No error messages
  - [ ] Response appears in chat
  - [ ] No "sorry" message

### 3. Test DBT Question Variant (Supported)
- [ ] Type question: "How to register?"
- [ ] Send question
- [ ] **Expected response**: Chatbot returns registration steps
  - [ ] Response appears in chat
  - [ ] No error messages

### 4. Test Non-DBT Question (Should Return "Not Found")
- [ ] Type question: "What is Python?"
- [ ] Send question
- [ ] **Expected response**: 
  - "Sorry, this answer is not found in this chatbot."
  - [ ] No error messages
  - [ ] Message appears in chat

### 5. Test Error Handling
- [ ] If chatbot shows error, check:
  - [ ] Backend running on port 4000?
  - [ ] Network tab (F12) - is request reaching `/api/chatbot`?
  - [ ] Check backend console for errors

## OTP Login Testing (Parent/Teacher/Volunteer/Official)

### 1. Parent Login Test
- [ ] Click **Parent** role card on home
- [ ] Redirected to http://localhost:3000/parents_login.html
- [ ] Page loads with form
- [ ] Enter mobile number: `9000000011`
- [ ] Click "Send OTP"
  - [ ] OTP section appears
  - [ ] Success message shown
  - [ ] Check backend console for OTP log
- [ ] Enter OTP code (from backend console): `123456` (example)
- [ ] Click "Verify OTP"
  - [ ] On success: Redirect to /parent_dashboard.html
  - [ ] Token saved to localStorage

### 2. Verify Cooldown
- [ ] Intentionally enter wrong OTP 3 times
- [ ] On 3rd attempt, captcha prompt appears
- [ ] System enforces 15-minute cooldown
- [ ] Try again before cooldown - error shown

## Final Validation Checklist

### Performance
- [ ] Page loads within 2 seconds
- [ ] No console errors (F12 → Console should be clean)
- [ ] Network requests all successful (F12 → Network tab)
- [ ] No warnings about deprecated code

### Security
- [ ] JWT token stored in localStorage (visible in DevTools)
- [ ] API requests include token in Authorization header
- [ ] CORS headers allow localhost:3000
- [ ] No sensitive data in console logs

### Responsiveness
- [ ] Desktop (1920px): All 3 columns visible
- [ ] Tablet (768px): Responsive layout
- [ ] Mobile (375px): Single column, readable text
- [ ] No horizontal scrolling on any resolution

### Accessibility
- [ ] Form labels visible and associated with inputs
- [ ] Focus states visible (Tab through form)
- [ ] Color contrast sufficient (dark text on light background)
- [ ] Buttons large enough to click easily

## Success Indicators

✅ **Complete Success When:**
1. Can login with demo credentials (College ID 2408410100057, Password 97929048)
2. See "Login successful! Welcome Shivam Sharma!" alert
3. Auto-redirect to /student_dashboard.html
4. Dashboard shows 6 sections in responsive grid
5. Token saved in localStorage
6. Chatbot returns proper DBT answers
7. Non-DBT questions return "not found" message
8. No console errors throughout flow
9. All pages responsive on mobile/tablet/desktop
10. Navigation smooth between pages

## Troubleshooting Guide

### Error: "Cannot GET /"
**Problem**: Backend not serving files
**Solution**:
```powershell
# Check if backend is running
npm start  # From backend folder

# Verify backend serving static files
# Open http://localhost:4000 in browser
# Should see index.html (not error page)
```

### Error: "Network error: Unexpected token '<'"
**Problem**: Frontend receiving HTML instead of JSON from API
**Solution**:
```powershell
# Verify CORS configured in backend/app.js
# Check that /api routes exist:
# - POST /api/auth/login-student
# - POST /api/auth/request-otp
# - POST /api/chatbot

# Test API directly:
# curl -X POST http://localhost:4000/api/auth/login-student \
#   -H "Content-Type: application/json" \
#   -d "{\"studentId\":\"2408410100057\",\"password\":\"97929048\"}"
```

### Error: "Student not found" on login
**Problem**: Demo student not seeded to MongoDB
**Solution**:
```powershell
cd backend
npm run seed

# Verify seeding worked:
# mongo
# > use dbt_portal_demo
# > db.students.find({ collegeId: "2408410100057" })
# Should show Shivam Sharma record
```

### Error: "MongoDB connection error"
**Problem**: MongoDB not running or connection string wrong
**Solution**:
```powershell
# Option 1: Start MongoDB service
# Windows Services: search "Services" app, find "MongoDB", click Start

# Option 2: Run MongoDB in Docker
docker run -d -p 27017:27017 mongo

# Option 3: Check connection string in backend/app.js
# Default: mongodb://127.0.0.1:27017/dbt_portal_demo
# If using Atlas, update MONGO_URI env variable
```

### Error: "Port already in use"
**Problem**: Another process using port 3000 or 4000
**Solution**:
```powershell
# Find process using port
netstat -ano | findstr :4000

# Kill process (replace PID with number from above)
taskkill /PID <PID> /F
```

### Button not responding
**Problem**: JavaScript not loaded or error in console
**Solution**:
1. Check browser console (F12 → Console) for errors
2. Verify `role-login.js` loaded (F12 → Sources)
3. Check that initRoleLogin() called at end of HTML

## Contact & Support

**If stuck:**
1. Check this checklist first
2. Review console errors (F12)
3. Check backend logs (terminal)
4. Verify MongoDB connection
5. Try restarting backend: `npm start`

**Files to reference:**
- QUICK_START.md - Setup instructions
- IMPLEMENTATION_SUMMARY.md - Architecture overview
- backend/app.js - Server configuration
- backend/routes/auth.js - API endpoints
- frontend/js/role-login.js - Frontend authentication

---

**You're all set!** 🎉 Follow this checklist to verify everything is working correctly.
