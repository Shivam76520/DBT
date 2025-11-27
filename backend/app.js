// Backend entry: Express server with mock in-memory database AND parent authentication
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const session = require('express-session');

const app = express();
// Use different port if 5000 is busy
const port = process.env.PORT || 3000;

// Enable CORS for all routes
app.use(cors({
  origin: true,
  credentials: true
}));

app.use(bodyParser.json());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session middleware for parent authentication
app.use(session({
  secret: process.env.SESSION_SECRET || 'dbt_portal_secret_key_2024',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false, // Set to true in production with HTTPS
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Simple request logger
app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.originalUrl, 'Origin:', req.headers.origin || 'none');
  next();
});

// CORS headers - Improved
app.use((req, res, next) => {
  const allowedOrigins = ['http://localhost:3000', 'http://127.0.0.1:3000'];
  const origin = req.headers.origin;
  
  if (allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
  
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Serve frontend static files
app.use(express.static(path.join(__dirname, '..', 'frontend')));

console.log('✓ Using mock in-memory database (no MongoDB required)');
console.log('✓ Demo student: College ID 2408410100057, Password 97929048');
console.log('✓ Demo parent: Mobile 9876543210, Aadhaar 123456789012\n');

// ✅ SIMPLIFIED ROUTES - Remove missing dependencies
app.post('/api/auth/login', (req, res) => {
  const { collegeId, password } = req.body;
  
  console.log('🔐 Student Login Attempt:', { collegeId, password });
  
  // Basic validation
  if (!collegeId || !password) {
    return res.status(400).json({
      success: false,
      error: 'College ID and password are required'
    });
  }
  
  // Demo validation
  if (collegeId === '2408410100057' && password === '97929048') {
    return res.json({
      success: true,
      token: 'demo-jwt-token-' + Date.now(),
      student: {
        collegeId: collegeId,
        name: 'Shivam Upadhyay',
        email: 'shivamupadhyayshivam30@gmail.com',
        class: 'B.tech 2nd year',
        branch: 'CSE'
      },
      message: 'Login successful!'
    });
  } else {
    return res.status(401).json({
      success: false,
      error: 'Invalid College ID or password'
    });
  }
});

// ✅ PARENT AUTHENTICATION ROUTES

// In-memory storage for OTPs (for demo)
const otpStore = new Map();
const parentStore = new Map();

// Generate random OTP
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Send OTP for parent login - FIXED VERSION
app.post('/api/auth/send-otp', (req, res) => {
  try {
    console.log('📱 Parent OTP Request received:', req.body);
    
    const { identifier, isAadhaar = false } = req.body;
    
    if (!identifier) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number or Aadhaar number is required'
      });
    }
    
    let mobileNumber;
    
    if (isAadhaar) {
      const cleanAadhaar = identifier.replace(/\s/g, '');
      
      if (cleanAadhaar.length !== 12) {
        return res.status(400).json({
          success: false,
          message: 'Invalid Aadhaar number'
        });
      }
      
      // For demo, use mock mobile linked to Aadhaar
      mobileNumber = '9876543210';
    } else {
      const cleanMobile = identifier.replace(/\D/g, '');
      
      if (cleanMobile.length !== 10) {
        return res.status(400).json({
          success: false,
          message: 'Invalid mobile number'
        });
      }
      
      mobileNumber = cleanMobile;
    }
    
    // Generate OTP
    const otp = generateOTP();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes
    
    // Store OTP
    otpStore.set(mobileNumber, {
      otp,
      expiresAt,
      attempts: 0,
      isUsed: false
    });
    
    // Auto-create parent if not exists
    if (!parentStore.has(mobileNumber)) {
      parentStore.set(mobileNumber, {
        id: 'parent_' + Date.now(),
        mobileNumber: mobileNumber,
        aadhaarNumber: isAadhaar ? identifier.replace(/\s/g, '') : null,
        name: 'Demo Parent User',
        email: 'parent@example.com',
        children: [
          {
            name: 'Rahul Kumar',
            age: 14,
            school: 'Delhi Public School',
            class: '9th Grade'
          },
          {
            name: 'Priya Kumar', 
            age: 12,
            school: 'Kendriya Vidyalaya',
            class: '7th Grade'
          }
        ],
        lastLogin: new Date(),
        createdAt: new Date()
      });
    }
    
    console.log(`📲 OTP for ${mobileNumber}: ${otp} (Expires: ${new Date(expiresAt).toLocaleTimeString()})`);
    
    res.json({
      success: true,
      message: 'OTP sent successfully',
      debugOtp: otp // Always send in demo for testing
    });
    
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send OTP: ' + error.message
    });
  }
});

// Verify OTP and parent login - FIXED VERSION
app.post('/api/auth/verify-otp', (req, res) => {
  try {
    console.log('✅ Parent OTP Verification received:', req.body);
    
    const { identifier, otp, isAadhaar = false } = req.body;
    
    if (!identifier || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Identifier and OTP are required'
      });
    }
    
    let mobileNumber;
    
    if (isAadhaar) {
      mobileNumber = '9876543210'; // Mock mobile for Aadhaar
    } else {
      mobileNumber = identifier.replace(/\D/g, '');
    }
    
    // Get OTP record
    const otpRecord = otpStore.get(mobileNumber);
    
    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'OTP not found or expired. Please request a new OTP.'
      });
    }
    
    if (otpRecord.isUsed) {
      return res.status(400).json({
        success: false, 
        message: 'OTP already used. Please request a new OTP.'
      });
    }
    
    if (otpRecord.expiresAt < Date.now()) {
      otpStore.delete(mobileNumber);
      return res.status(400).json({
        success: false,
        message: 'OTP expired. Please request a new OTP.'
      });
    }
    
    if (otpRecord.attempts >= 3) {
      return res.status(400).json({
        success: false,
        message: 'Too many failed attempts. Please request a new OTP.'
      });
    }
    
    if (otpRecord.otp !== otp) {
      otpRecord.attempts += 1;
      return res.status(400).json({
        success: false,
        message: `Invalid OTP. ${3 - otpRecord.attempts} attempts remaining.`
      });
    }
    
    // OTP is valid - mark as used
    otpRecord.isUsed = true;
    
    // Get parent data
    const parent = parentStore.get(mobileNumber);
    
    if (!parent) {
      return res.status(404).json({
        success: false,
        message: 'Parent not found'
      });
    }
    
    // Update last login
    parent.lastLogin = new Date();
    
    // Store in session
    req.session.parentId = parent.id;
    req.session.isLoggedIn = true;
    req.session.loginMethod = isAadhaar ? 'aadhaar' : 'mobile';
    req.session.parentData = parent;
    
    console.log('✅ Parent login successful:', parent.name);
    
    res.json({
      success: true,
      message: 'Login successful! Redirecting to dashboard...',
      parent: {
        id: parent.id,
        name: parent.name,
        loginMethod: isAadhaar ? 'aadhaar' : 'mobile'
      },
      redirectUrl: '/parent_dashboard.html'
    });
    
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'OTP verification failed: ' + error.message
    });
  }
});

// Check parent authentication status
app.get('/api/auth/check-auth', (req, res) => {
  console.log('🔍 Checking auth status:', req.session);
  
  if (req.session.isLoggedIn && req.session.parentId) {
    res.json({
      isLoggedIn: true,
      parentId: req.session.parentId,
      parentData: req.session.parentData
    });
  } else {
    res.json({
      isLoggedIn: false
    });
  }
});

// Parent logout
app.post('/api/auth/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
      return res.status(500).json({
        success: false,
        message: 'Logout failed'
      });
    }
    
    res.json({
      success: true,
      message: 'Logout successful'
    });
  });
});

// Get parent dashboard data
app.get('/api/parent/dashboard', (req, res) => {
  if (!req.session.isLoggedIn || !req.session.parentId) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }
  
  const parent = req.session.parentData;
  
  if (!parent) {
    return res.status(404).json({
      success: false,
      message: 'Parent not found'
    });
  }
  
  const dashboardData = {
    parent: {
      name: parent.name,
      mobileNumber: parent.mobileNumber,
      aadhaarNumber: parent.aadhaarNumber,
      loginMethod: req.session.loginMethod
    },
    familyOverview: {
      totalChildren: parent.children.length,
      activeBenefits: 3,
      pendingApplications: 1,
      totalAmountReceived: 15000
    },
    recentActivities: [
      {
        id: 1,
        action: 'Scholarship Applied',
        date: '2024-01-15',
        status: 'Approved'
      },
      {
        id: 2,
        action: 'Fee Reimbursement',
        date: '2024-01-10',
        status: 'Pending'
      },
      {
        id: 3,
        action: 'Book Allowance',
        date: '2024-01-05', 
        status: 'Approved'
      }
    ],
    children: parent.children,
    quickStats: {
      totalBenefits: 5,
      approvedBenefits: 3,
      pendingBenefits: 1,
      rejectedBenefits: 1
    }
  };
  
  res.json({
    success: true,
    data: dashboardData
  });
});

// Simple stats endpoint (for main dashboard)
app.get('/api/stats', (req, res) => {
  res.json({
    totalStudents: 1200, 
    dbtEnabled: 842, 
    volunteers: 56, 
    annualAmount: '₹12,40,000'
  });
});

// Quick ping endpoint
app.get('/api/ping', (req, res) => {
  res.json({ ok: true, now: new Date().toISOString() });
});

// Token verification endpoint (for student auth)
app.get('/api/verify-token', (req, res) => {
  res.json({ valid: true });
});

// Clean up expired OTPs periodically (every 5 minutes)
setInterval(() => {
  const now = Date.now();
  let cleaned = 0;
  
  for (const [mobile, record] of otpStore.entries()) {
    if (record.expiresAt < now) {
      otpStore.delete(mobile);
      cleaned++;
    }
  }
  
  if (cleaned > 0) {
    console.log(`🧹 Cleaned ${cleaned} expired OTPs`);
  }
}, 5 * 60 * 1000);

// Fallback to serve index.html
app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({error:'API endpoint not found'});
  }
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

const server = app.listen(port, '0.0.0.0', () => {
  console.log(`\n✓ Server running on http://localhost:${port}`);
  console.log(`✓ Frontend available at http://localhost:${port}`);
  console.log(`✓ Student Login API: http://localhost:${port}/api/auth/login`);
  console.log(`✓ Parent OTP API: http://localhost:${port}/api/auth/send-otp`);
  console.log(`✓ Parent Dashboard: http://localhost:${port}/parent_dashboard.html\n`);
  
  // Show demo credentials
  console.log('🎯 DEMO CREDENTIALS:');
  console.log('   Student: College ID = 2408410100057, Password = 97929048');
  console.log('   Parent: Mobile = 9876543210, Aadhaar = 123456789012');
  console.log('   OTP: Check server console after requesting OTP\n');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${port} is already in use. Please:`);
    console.error('   1. Close other applications using this port');
    console.error('   2. Or use a different port by setting PORT environment variable');
    console.error('   3. Or wait a few minutes and try again');
    process.exit(1);
  } else {
    console.error('Server error:', err);
  }
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
});