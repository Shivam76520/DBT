# Parent Login Complete Flow - Setup & Test Guide

## Demo Credentials
- **Parent Mobile:** 9792904832
- **OTP Code:** 998469
- **Student College ID:** 2408410100057
- **Student Password:** 97929048

## Complete Setup (Copy & Run These Commands)

### Terminal 1: Start Backend
```powershell
cd "C:\Users\Prakhar Chaudhary\OneDrive\Desktop\tech4transparency - Copy\DBT\backend"
npm start
```

Expected Output:
```
✓ Using mock in-memory database (no MongoDB required)
✓ Demo student: College ID 2408410100057, Password 97929048
✓ Server running on http://localhost:4000
```

### Terminal 2: Start Frontend
```powershell
cd "C:\Users\Prakhar Chaudhary\OneDrive\Desktop\tech4transparency - Copy\DBT\frontend"
python -m http.server 3000
```

Expected Output:
```
Serving HTTP on 0.0.0.0 port 3000
```

## Test Option 1: Automated Test Page

1. Open browser: `http://127.0.0.1:3000/test-parent-login.html`
2. Page will automatically test:
   - Request OTP for parent (mobile 9792904832)
   - Verify OTP (code 998469)
   - Student login (College ID 2408410100057, Password 97929048)
3. Check the results shown on page (green = success, red = error)
4. Check backend terminal for logs

## Test Option 2: Manual Parent Login

1. Open browser: `http://127.0.0.1:3000`
2. Click **Parent** role card
3. Fill Mobile: `9792904832`
4. Click **Send OTP**
   - You should see: "OTP sent (demo - check backend console)"
   - Check backend terminal for: "✓ OTP created for parent 9792904832 - code: ..."
5. Fill OTP: `998469`
6. Click **Verify OTP**
   - Should redirect to `/parent_dashboard.html`
   - Should show 5 parent sections

## Test Option 3: Manual Student Login

1. Open browser: `http://127.0.0.1:3000`
2. Click **Student** role card
3. Fill College ID: `2408410100057`
4. Fill Password: `97929048`
5. Click **Sign in**
   - Should show: "✓ Login successful! Welcome Shivam Sharma!"
   - Should redirect to `/student_dashboard.html`
   - Should show 6 student sections

## What Should Happen

### For Parent Login:
```
Frontend → POST /api/auth/request-otp → Backend creates session → Frontend shows OTP input
Frontend → POST /api/auth/verify-otp → Backend validates OTP (998469) → Frontend redirects to /parent_dashboard.html
```

### For Student Login:
```
Frontend → POST /api/auth/login-student → Backend validates password → Frontend redirects to /student_dashboard.html
```

## Backend Logs You Should See

When you attempt parent login with mobile `9792904832`:

```
2025-11-26T... POST /api/auth/request-otp Origin: http://127.0.0.1:3000
✓ OTP created for parent 9792904832 - code: 123456 (Demo only - check backend console)
2025-11-26T... POST /api/auth/verify-otp Origin: http://127.0.0.1:3000
✓ OTP verified successfully for parent 9792904832
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Network error: failed to fetch" | Check backend is running on port 4000. Check browser Console (F12) for CORS errors. |
| "Invalid OTP" on verify | Make sure OTP is exactly `998469`. |
| "Student not found" | Demo student has College ID `2408410100057` |
| Backend "Unable to connect" | Port 4000 might be in use. Kill node.exe: `taskkill /F /IM node.exe` |

## Files Modified/Created

- `backend/mock-db.js` - Added demo parent (mobile 9792904832) + demo OTP session (code 998469)
- `backend/routes/auth.js` - Fixed /api/auth/request-otp and /api/auth/verify-otp to work with mock DB
- `backend/app.js` - Added CORS headers, request logging, /api/ping endpoint
- `frontend/js/role-login.js` - Removed credentials: 'include', use 127.0.0.1:4000 for backend
- `frontend/test-parent-login.html` - NEW automated test page

## Expected Behavior

✅ Parent login with OTP → Redirects to parent_dashboard.html with 5 sections
✅ Student login with password → Redirects to student_dashboard.html with 6 sections
✅ Backend logs all requests with timestamps and Origin
✅ No CORS or JSON parse errors in browser console
