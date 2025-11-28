const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

// Dummy database - Complete with all users
const users = {
    students: [
        {
            collegeId: '2408410100057',
            password: '97929048', // Plain password for demo
            name: 'Shivam Upadhyay',
            phone: '9792904832',
            email: 'shivamupadhyayupadhyay30@gmail.com',
            aadhaar: '836050061335'
        },
        // Add more demo students with different passwords
        {
            collegeId: '2408410100058',
            password: '12345678', // Different password
            name: 'Demo Student',
            phone: '9876543210',
            email: 'demo@student.com',
            aadhaar: '123456789012'
        }
    ],
    parents: [
        {
            mobile: '9792904832',
            aadhaar: '836050061335',
            name: 'Shivam Upadhyay Parent',
            children: ['2408410100057']
        }
    ]
};

// OTP storage (in production, use Redis)
const otpStore = new Map();

// Generate OTP
function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// Student Login - FIXED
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
        
        // Simple password check - use actual password from student object
        const isValidPassword = student.password === password;
        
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
                email: student.email,
                aadhaar: student.aadhaar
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
    
    // In a real app, send email with reset link
    console.log(`📧 Password reset requested for ${student.name}`);
    console.log(`🔗 Reset Token: ${resetToken}`);
    
    res.json({
        success: true,
        message: 'Password reset instructions sent to your email',
        resetToken, // For demo purposes
        demoMessage: `Demo: Use this token to reset - ${resetToken}`
    });
});

// Reset Password
router.post('/reset-password', (req, res) => {
    const { resetToken, newPassword, collegeId } = req.body;
    
    // Find student
    const student = users.students.find(s => s.collegeId === collegeId);
    
    if (!student) {
        return res.status(404).json({
            success: false,
            error: 'Student not found'
        });
    }
    
    // In production, verify resetToken properly
    console.log(`🔑 Password reset for ${student.name}`);
    console.log(`🆕 New Password: ${newPassword}`);
    console.log(`🔐 Reset Token: ${resetToken}`);
    
    // Update password in demo (in real app, hash and save to database)
    student.password = newPassword;
    
    res.json({
        success: true,
        message: 'Password reset successfully'
    });
});

module.exports = router;