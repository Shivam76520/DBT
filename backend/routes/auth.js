const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const svgCaptcha = require('svg-captcha');
const { v4: uuidv4 } = require('uuid');

// Use mock database (no MongoDB required)
const mockDb = require('../mock-db');
const OtpSession = mockDb.otpSessions;
const Student = mockDb.students;
const { sendSms } = require('../services/smsProvider');

// In-memory captcha store: { captchaId: {text, createdAt} }
const captchaStore = new Map();

// In-memory storage for parent OTPs and data
const parentOtpStore = new Map();
const parentStore = new Map();

function roleToRedirect(role){
  switch((role||'').toLowerCase()){
    case 'student': return '/student_dashboard.html';
    case 'parent': return '/parent_dashboard.html';
    case 'teacher': return '/teacher_dashboard.html';
    case 'volunteer': return '/citizen_dashboard.html';
    case 'beo': return '/beo_dashboard.html';
    case 'deo': return '/deo_dashboard.html';
    case 'state':
    case 'admin': return '/state_dbt_officer_dashboard.html';
    default: return '/index.html';
  }
}

// Helper to find mobile for identifier based on role
async function resolveMobileForIdentifier(role, identifier){
  if(!identifier) return null;
  // if direct mobile
  if(/^[6-9]\d{9}$/.test(identifier)) return identifier;
  try{
    if(role==='parent'){
      const p = await Parent.findOne({ mobile: identifier }) || await Parent.findOne({ aadhaar: identifier });
      return p ? p.mobile : null;
    }
    if(role==='teacher'){
      const t = await Teacher.findOne({ teacherId: identifier }) || await Teacher.findOne({ mobile: identifier });
      return t ? t.mobile : null;
    }
    if(role==='volunteer'){
      const v = await Volunteer.findOne({ aadhaar: identifier }) || await Volunteer.findOne({ mobile: identifier });
      return v ? v.mobile : null;
    }
    if(role==='beo' || role==='deo' || role==='state' || role==='admin'){
      const a = await Admin.findOne({ mobile: identifier }) || await Admin.findOne({ name: identifier });
      return a ? a.mobile : null;
    }
    return null;
  }catch(e){
    console.error('resolveMobile error',e);
    return null;
  }
}

// Generate OTP for parent authentication
function generateParentOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// GET /api/auth/captcha -> returns svg and captchaId
router.get('/captcha', (req,res)=>{
  const captcha = svgCaptcha.create({size:4, noise:1, color:true});
  const id = uuidv4();
  captchaStore.set(id, { text: captcha.text, createdAt: Date.now() });
  // expire after 5 minutes
  setTimeout(()=>captchaStore.delete(id), 5*60*1000);
  res.json({ captchaId: id, svg: captcha.data });
});

// ✅ PARENT AUTHENTICATION ROUTES

// Send OTP for parent login
router.post('/send-otp', async (req, res) => {
  try {
    const { identifier, isAadhaar = false } = req.body;
    
    console.log('📱 Parent OTP Request:', { identifier, isAadhaar });
    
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
    const otp = generateParentOTP();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes
    
    // Store OTP
    parentOtpStore.set(mobileNumber, {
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
    
    console.log(`📲 Parent OTP for ${mobileNumber}: ${otp} (Expires: ${new Date(expiresAt).toLocaleTimeString()})`);
    
    res.json({
      success: true,
      message: 'OTP sent successfully',
      debugOtp: process.env.NODE_ENV === 'production' ? undefined : otp
    });
    
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send OTP'
    });
  }
});

// Verify OTP and parent login
router.post('/verify-otp', async (req, res) => {
  try {
    const { identifier, otp, isAadhaar = false } = req.body;
    
    console.log('✅ Parent OTP Verification:', { identifier, otp, isAadhaar });
    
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
    const otpRecord = parentOtpStore.get(mobileNumber);
    
    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'OTP not found or expired'
      });
    }
    
    if (otpRecord.isUsed) {
      return res.status(400).json({
        success: false, 
        message: 'OTP already used'
      });
    }
    
    if (otpRecord.expiresAt < Date.now()) {
      parentOtpStore.delete(mobileNumber);
      return res.status(400).json({
        success: false,
        message: 'OTP expired'
      });
    }
    
    if (otpRecord.attempts >= 3) {
      return res.status(400).json({
        success: false,
        message: 'Too many failed attempts'
      });
    }
    
    if (otpRecord.otp !== otp) {
      otpRecord.attempts += 1;
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP'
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
      message: 'Login successful',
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
      message: 'OTP verification failed'
    });
  }
});

// Check parent authentication status
router.get('/check-auth', (req, res) => {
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
router.post('/logout', (req, res) => {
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

// ✅ EXISTING ROUTES (Unchanged)

// POST /api/auth/request-otp
// body: { identifier, role }
router.post('/request-otp', async (req,res)=>{
  try{
    const { identifier, role } = req.body;
    if(!identifier || !role) return res.status(400).json({ error: 'identifier and role required' });

    const mobile = identifier;

    // Create OTP
    const code = String(Math.floor(100000 + Math.random()*900000));
    const sessionId = uuidv4();
    const expiresAt = new Date(Date.now() + 5*60*1000); // 5 minutes

    // Create session in mock DB
    const session = OtpSession.create({
      sessionId,
      identifier,
      role,
      code,
      expiresAt
    });

    // Send SMS (logs to console in demo)
    if(mobile) await sendSms({ to: mobile, message: `Your DBT OTP is ${code}. It expires in 5 minutes.` });

    console.log('✓ OTP created for', role, identifier, '- code:', code, '(Demo only - check backend console)');
    res.json({ ok:true, sessionId, expiresAt });
  }catch(err){
    console.error('request-otp error', err);
    res.status(500).json({ error: 'Failed to send OTP: ' + err.message });
  }
});

// POST /api/auth/resend-otp
router.post('/resend-otp', async (req,res)=>{
  try{
    const { sessionId } = req.body;
    if(!sessionId) return res.status(400).json({ error:'sessionId required' });
    const s = await OtpSession.findOne({ sessionId });
    if(!s) return res.status(404).json({ error:'Session not found' });
    // prevent too frequent resend
    if(Date.now() - new Date(s.createdAt).getTime() < 30*1000) return res.status(429).json({ error:'Wait before resending' });
    // generate a new code and update
    const code = String(Math.floor(100000 + Math.random()*900000));
    s.code = code;
    s.attempts = 0;
    s.expiresAt = new Date(Date.now() + 5*60*1000);
    await s.save();
    const mobile = await resolveMobileForIdentifier(s.role, s.identifier) || s.identifier;
    if(mobile) await sendSms({ to: mobile, message: `Your DBT OTP is ${code}. It expires in 5 minutes.` });
    res.json({ ok:true, sessionId: s.sessionId, expiresAt: s.expiresAt });
  }catch(e){
    console.error('resend-otp error',e);
    res.status(500).json({ error:'Internal error' });
  }
});

// POST /api/auth/verify-otp
// body: { sessionId, code, captchaId, captchaValue, rememberDevice }
router.post('/verify-otp', async (req,res)=>{
  try{
    const { sessionId, code, captchaId, captchaValue, rememberDevice } = req.body;
    if(!sessionId || !code) return res.status(400).json({ error:'sessionId and code required' });
    
    // Find session in mock DB
    const s = OtpSession.findOne({ sessionId });
    if(!s) {
      console.error('Session not found:', sessionId);
      return res.status(404).json({ error:'Session not found' });
    }
    
    if(s.used) return res.status(400).json({ error:'OTP already used' });
    if(s.expiresAt && new Date() > s.expiresAt) return res.status(400).json({ error:'OTP expired' });

    // If there were previous failed attempts, require captcha
    if(s.attempts > 0){
      if(!captchaId || !captchaValue) return res.status(400).json({ error:'captcha required after failed attempts' });
      const entry = captchaStore.get(captchaId);
      if(!entry || entry.text.toLowerCase() !== String(captchaValue).toLowerCase()) return res.status(400).json({ error:'captcha invalid' });
      captchaStore.delete(captchaId);
    }

    // Check OTP code match
    if(String(s.code).trim() !== String(code).trim()){
      s.attempts = (s.attempts || 0) + 1;
      if(s.attempts >= 3){
        s.cooldownUntil = new Date(Date.now() + 15*60*1000);
      }
      console.log('Invalid OTP. Attempts:', s.attempts);
      return res.status(400).json({ error:'Invalid OTP', attempts: s.attempts });
    }

    // Mark as used
    s.used = true;

    // Issue JWT with user info
    const payload = { 
      identifier: s.identifier, 
      role: s.role,
      sessionId: s.sessionId
    };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'demo-secret', { expiresIn: '8h' });

    console.log('✓ OTP verified successfully for', s.role, s.identifier);
    res.json({ ok:true, token, redirect: roleToRedirect(s.role) });
  }catch(e){
    console.error('verify-otp error',e);
    res.status(500).json({ error:'Internal error: ' + e.message });
  }
});

// routes/auth.js me ye route hona chahiye
router.post('/login', (req, res) => {
  // login logic
});


// POST /api/auth/login-student
// body: { studentId, password }
router.post('/login-student', async (req,res)=>{
  try{
    const { studentId, password } = req.body;
    if(!studentId || !password) return res.status(400).json({ error:'studentId and password required' });
    
    // Search by collegeId, aadhaar, _id, or mobile in mock DB
    const s = Student.findOne(studentId);
    if(!s) return res.status(401).json({ error:'Student not found' });
    
    // Support plain or hashed stored password
    let passwordMatch = false;
    if(s.password){
      try{ passwordMatch = await bcrypt.compare(password, s.password); }catch(e){ passwordMatch = (s.password === password); }
    } else {
      passwordMatch = (s.password === password);
    }
    if(!passwordMatch) return res.status(401).json({ error:'Invalid credentials' });
    
    const token = jwt.sign({ identifier: s._id, role: 'student', name: s.name }, process.env.JWT_SECRET || 'demo-secret', { expiresIn: '8h' });
    res.json({ ok:true, token, redirect: roleToRedirect('student'), name: s.name });
  }catch(e){
    console.error('login-student error',e);
    res.status(500).json({ error:'Internal error: ' + e.message });
  }
});

// POST /api/auth/forgot - start password reset via OTP (student)
router.post('/forgot', async (req,res)=>{
  try{
    const { role, identifier } = req.body;
    if(!role || !identifier) return res.status(400).json({ error:'role and identifier required' });
    // delegate to request-otp behaviour for now
    req.body.role = role;
    req.body.identifier = identifier;
    // reuse request-otp logic by calling internally
    return router.handle(req, res);
  }catch(e){
    console.error('forgot error',e);
    res.status(500).json({ error:'Internal error' });
  }
});

// Clean up expired parent OTPs periodically (every 5 minutes)
setInterval(() => {
  const now = Date.now();
  let cleaned = 0;
  
  for (const [mobile, record] of parentOtpStore.entries()) {
    if (record.expiresAt < now) {
      parentOtpStore.delete(mobile);
      cleaned++;
    }
  }
  
  if (cleaned > 0) {
    console.log(`🧹 Cleaned ${cleaned} expired parent OTPs`);
  }
}, 5 * 60 * 1000);

module.exports = router;