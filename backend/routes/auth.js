const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

// Dummy database (replace with real database)
const users = {
    students: [
        {
            collegeId: '2408410100057',
            password: '$2a$10$8K1p/a0dRTlR0.2Q1Q1Q1O', // hashed "97929048"
            name: 'Shivam Upadhyay',
            phone: '9792904832',
            email: 'shivamupadhyayupadhyay30@gmail.com',
            aadhaar: '836050061335'
        }
    ],
    parents: [
        {
            mobile: '9792904832',
            aadhaar: '836050061335',
            name: 'Shivam Upadhyay Parent',
            children: ['2408410100057']
        },
        {
            mobile: '9569796227',
            aadhaar: '333628482017',
            name: 'Aakarshika Tiwari Parent'
        }
    ],
    teachers: [
        {
            teacherId: 'TCHR-001',
            name: 'Demo Teacher',
            mobile: '9876543210',
            email: 'teacher@school.com'
        }
    ],
    officials: [
        {
            officialId: 'OFF-001',
            email: 'official@gov.in',
            mobile: '9876543210',
            name: 'Demo Official',
            role: 'beo'
        }
    ]
};

// OTP storage (in production, use Redis)
const otpStore = new Map();

// Generate OTP
function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// Student Login
router.post('/login', async (req, res) => {
    try {
        const { collegeId, password } = req.body;
        
        console.log('🔐 Login attempt for:', collegeId);
        
        const student = users.students.find(s => s.collegeId === collegeId);
        
        if (!student) {
            return res.status(401).json({
                success: false,
                error: 'Invalid College ID'
            });
        }
        
        // Simple password check (in real app, use bcrypt.compare)
        const isValidPassword = password === '97929048'; // Demo password
        
        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                error: 'Invalid password'
            });
        }
        
        // Generate token
        const token = jwt.sign(
            { 
                userId: student.collegeId, 
                role: 'student',
                name: student.name 
            },
            process.env.JWT_SECRET || 'fallback_secret_key',
            { expiresIn: '24h' }
        );
        
        res.json({
            success: true,
            token,
            student: {
                collegeId: student.collegeId,
                name: student.name,
                phone: student.phone,
                email: student.email
            }
        });
        
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});

// Request OTP
router.post('/request-otp', (req, res) => {
    const { identifier, role } = req.body;
    
    console.log(`📱 OTP requested for ${role}:`, identifier);
    
    let user;
    
    switch(role) {
        case 'parent':
            user = users.parents.find(p => 
                p.mobile === identifier || p.aadhaar === identifier.replace(/\s/g, '')
            );
            break;
        case 'teacher':
            user = users.teachers.find(t => t.teacherId === identifier);
            break;
        case 'official':
            user = users.officials.find(o => 
                o.officialId === identifier || o.email === identifier || o.mobile === identifier
            );
            break;
        case 'volunteer':
            // For volunteers, use Aadhaar
            user = { mobile: '9876543210' }; // Demo
            break;
    }
    
    if (!user) {
        return res.status(404).json({
            success: false,
            error: 'User not found'
        });
    }
    
    const otp = generateOTP();
    const otpId = uuidv4();
    
    // Store OTP with expiration (10 minutes)
    otpStore.set(otpId, {
        otp,
        identifier,
        role,
        expiresAt: Date.now() + 10 * 60 * 1000
    });
    
    console.log(`✅ OTP ${otp} generated for ${identifier}`);
    
    res.json({
        success: true,
        otpId,
        message: `Demo OTP: ${otp} (Valid for 10 minutes)`,
        demoOtp: otp // Remove in production
    });
});

// Verify OTP
router.post('/verify-otp', (req, res) => {
    const { otpId, otp, role } = req.body;
    
    console.log(`🔍 Verifying OTP for ${role}:`, otp);
    
    const otpData = otpStore.get(otpId);
    
    if (!otpData) {
        return res.status(400).json({
            success: false,
            error: 'Invalid OTP session'
        });
    }
    
    if (Date.now() > otpData.expiresAt) {
        otpStore.delete(otpId);
        return res.status(400).json({
            success: false,
            error: 'OTP expired'
        });
    }
    
    if (otpData.otp !== otp) {
        return res.status(400).json({
            success: false,
            error: 'Invalid OTP'
        });
    }
    
    // OTP verified successfully
    otpStore.delete(otpId);
    
    let user;
    switch(role) {
        case 'parent':
            user = users.parents.find(p => 
                p.mobile === otpData.identifier || p.aadhaar === otpData.identifier
            );
            break;
        case 'teacher':
            user = users.teachers.find(t => t.teacherId === otpData.identifier);
            break;
        case 'official':
            user = users.officials.find(o => 
                o.officialId === otpData.identifier || o.email === otpData.identifier
            );
            break;
    }
    
    if (!user) {
        return res.status(404).json({
            success: false,
            error: 'User not found'
        });
    }
    
    // Generate token
    const token = jwt.sign(
        { 
            userId: user.mobile || user.teacherId || user.officialId,
            role: role,
            name: user.name 
        },
        process.env.JWT_SECRET || 'fallback_secret_key',
        { expiresIn: '24h' }
    );
    
    res.json({
        success: true,
        token,
        user: {
            id: user.mobile || user.teacherId || user.officialId,
            name: user.name,
            role: role
        }
    });
});

// Forgot Password - Request Reset
router.post('/forgot-password', (req, res) => {
    const { collegeId, email } = req.body;
    
    const student = users.students.find(s => 
        s.collegeId === collegeId && s.email === email
    );
    
    if (!student) {
        return res.status(404).json({
            success: false,
            error: 'No account found with these details'
        });
    }
    
    const resetToken = uuidv4();
    // In production, store resetToken in database with expiration
    
    res.json({
        success: true,
        message: 'Password reset instructions sent to your email',
        resetToken // In production, send via email
    });
});

// Reset Password
router.post('/reset-password', (req, res) => {
    const { resetToken, newPassword } = req.body;
    
    // In production, verify resetToken and update password in database
    
    res.json({
        success: true,
        message: 'Password reset successfully'
    });
});

module.exports = router;