const express = require('express');
const router = express.Router();

// Mock Aadhaar database with your provided data - FIXED DATA STRUCTURE
const aadhaarData = [
    {
        aadhaar: '836050061335',
        name: 'Shivam Upadhyay',
        phone: '9792904832',
        email: 'shivamupadhyayupadhyay30@gmail.com',
        dbtStatus: 'active',
        amount: 15000,
        lastTransaction: '2024-01-15'
    },
    {
        aadhaar: '333628482017',
        name: 'Aakarshika Tiwari', 
        phone: '9569796227',
        email: 'aakarshikat002@gmail.com',
        dbtStatus: 'inactive',
        amount: 0,
        lastTransaction: null
    },
    {
        aadhaar: '706588704523',
        name: 'Vaishnavi Srivastav',
        phone: '9026649102',
        email: 'vaishnavisrivastava8771@gmail.com',
        dbtStatus: 'inactive',
        amount: 0,
        lastTransaction: null
    },
    {
        aadhaar: '683959223993',
        name: 'Akash Kumar Pandey',
        phone: '9511018509',
        email: 'pakashpandey422@gmail.com',
        dbtStatus: 'inactive',
        amount: 0,
        lastTransaction: null
    },
    {
        aadhaar: '957049879861',
        name: 'Raunak Gupta',
        phone: '6386038421',
        email: 'itzg209@gmail.com',
        dbtStatus: 'inactive',
        amount: 0,
        lastTransaction: null
    },
    {
        aadhaar: '288011868724',
        name: 'Ambika Shrivastav',
        phone: '6386187218',
        email: 'ambikashrivastava786@gmail.com',
        dbtStatus: 'inactive',
        amount: 0,
        lastTransaction: null
    }
];

// OTP storage for Aadhaar verification
const aadhaarOtpStore = new Map();

// Generate OTP
function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// Request Aadhaar OTP - FIXED RESPONSE
router.post('/request-otp', (req, res) => {
    const { aadhaar } = req.body;
    
    console.log(`📱 Aadhaar OTP requested for: ${aadhaar}`);
    
    // Clean aadhaar number (remove spaces)
    const cleanAadhaar = aadhaar.replace(/\s/g, '');
    
    // Find user by Aadhaar
    const user = aadhaarData.find(u => u.aadhaar === cleanAadhaar);
    
    if (!user) {
        return res.status(404).json({
            success: false,
            error: 'Aadhaar number not found in our system'
        });
    }
    
    const otp = generateOTP();
    const otpId = Math.random().toString(36).substring(7);
    
    // Store OTP with expiration (5 minutes)
    aadhaarOtpStore.set(otpId, {
        otp,
        aadhaar: cleanAadhaar,
        user: user,
        expiresAt: Date.now() + 5 * 60 * 1000 // 5 minutes
    });
    
    console.log(`✅ Aadhaar OTP ${otp} generated for ${user.name}`);
    
    res.json({
        success: true,
        otpId,
        message: `OTP sent to registered mobile ending with ${user.phone.slice(-4)}`,
        demoOtp: otp, // For demo purposes
        userName: user.name
    });
});

// Verify Aadhaar OTP - FIXED RESPONSE STRUCTURE
router.post('/verify-otp', (req, res) => {
    const { otpId, otp, aadhaar } = req.body;
    
    console.log(`🔍 Verifying Aadhaar OTP: ${otp}`);
    
    const otpData = aadhaarOtpStore.get(otpId);
    
    if (!otpData) {
        return res.status(400).json({
            success: false,
            error: 'Invalid OTP session. Please request OTP again.'
        });
    }
    
    if (Date.now() > otpData.expiresAt) {
        aadhaarOtpStore.delete(otpId);
        return res.status(400).json({
            success: false,
            error: 'OTP expired. Please request a new OTP.'
        });
    }
    
    if (otpData.otp !== otp) {
        return res.status(400).json({
            success: false,
            error: 'Invalid OTP. Please enter the correct OTP.'
        });
    }
    
    if (otpData.aadhaar !== aadhaar.replace(/\s/g, '')) {
        return res.status(400).json({
            success: false,
            error: 'Aadhaar number mismatch.'
        });
    }
    
    // OTP verified successfully
    aadhaarOtpStore.delete(otpId);
    
    const user = otpData.user;
    
    console.log(`✅ Aadhaar OTP verified for ${user.name}`);
    
    // Return COMPLETE DBT status data - FIXED STRUCTURE
    const dbtData = {
        status: user.dbtStatus,
        amount: user.amount,
        lastTransaction: user.lastTransaction,
        nextExpected: user.dbtStatus === 'active' ? '2024-02-15' : null,
        bankName: 'State Bank of India',
        accountNumber: `XXXXXX${user.phone.slice(-4)}`,
        studentName: user.name,
        aadhaar: user.aadhaar,
        phone: user.phone,
        email: user.email,
        timestamp: new Date().toISOString(),
        color: user.dbtStatus === 'active' ? 'green' : 'red',
        ifsc: 'SBIN0001234',
        message: user.dbtStatus === 'active' 
               ? '🎉 Your DBT is active and running!' 
               : '❌ Your DBT is currently inactive. Please contact administration.'
    };
    
    res.json({
        success: true,
        data: dbtData, // ✅ YEH LINE IMPORTANT HAI
        message: `Welcome ${user.name}! DBT status retrieved successfully.`
    });
});

module.exports = router;