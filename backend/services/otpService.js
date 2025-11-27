const OTP = require('../models/OTP');
const Parent = require('../models/Parent');

class OTPService {
  // Generate random 6-digit OTP
  static generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Create OTP record
  static async createOTP(mobileNumber, purpose = 'login') {
    // Clean mobile number
    const cleanMobile = mobileNumber.replace(/\D/g, '');
    
    // Delete any existing OTPs for this mobile
    await OTP.deleteMany({ mobileNumber: cleanMobile });
    
    const otp = this.generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    
    const otpRecord = new OTP({
      mobileNumber: cleanMobile,
      otp,
      purpose,
      expiresAt
    });
    
    await otpRecord.save();
    
    // In production, integrate with SMS gateway here
    console.log(`OTP for ${cleanMobile}: ${otp}`);
    
    return otp;
  }

  // Verify OTP
  static async verifyOTP(mobileNumber, enteredOTP) {
    const cleanMobile = mobileNumber.replace(/\D/g, '');
    
    const otpRecord = await OTP.findOne({
      mobileNumber: cleanMobile,
      isUsed: false,
      expiresAt: { $gt: new Date() }
    });
    
    if (!otpRecord) {
      throw new Error('OTP not found or expired');
    }
    
    if (otpRecord.attempts >= 3) {
      throw new Error('Too many failed attempts');
    }
    
    if (otpRecord.otp !== enteredOTP) {
      otpRecord.attempts += 1;
      await otpRecord.save();
      throw new Error('Invalid OTP');
    }
    
    // Mark OTP as used
    otpRecord.isUsed = true;
    await otpRecord.save();
    
    return true;
  }

  // Find or create parent by mobile/aadhaar
  static async findOrCreateParent(identifier, isAadhaar = false) {
    let parent;
    
    if (isAadhaar) {
      const cleanAadhaar = identifier.replace(/\s/g, '');
      parent = await Parent.findOne({ aadhaarNumber: cleanAadhaar });
      
      if (!parent) {
        // In real scenario, you might want to verify Aadhaar with UIDAI API
        parent = new Parent({
          aadhaarNumber: cleanAadhaar,
          name: 'Parent User', // This would come from Aadhaar verification
          children: [] // Would be populated from actual data
        });
        await parent.save();
      }
    } else {
      const cleanMobile = identifier.replace(/\D/g, '');
      parent = await Parent.findOne({ mobileNumber: cleanMobile });
      
      if (!parent) {
        parent = new Parent({
          mobileNumber: cleanMobile,
          name: 'Parent User',
          children: []
        });
        await parent.save();
      }
    }
    
    return parent;
  }
}

module.exports = OTPService;