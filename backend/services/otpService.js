const nodemailer = require('nodemailer');

class OTPService {
    constructor() {
        this.transporter = nodemailer.createTransporter({
            service: process.env.EMAIL_SERVICE,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
    }

    async sendOTPEmail(email, otp) {
        try {
            const mailOptions = {
                from: process.env.EMAIL_USER,
                to: email,
                subject: 'DBT Portal - OTP Verification',
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                        <h2 style="color: #005bbb;">DBT Portal Verification</h2>
                        <p>Your OTP for login is:</p>
                        <div style="background: #f5f7fa; padding: 20px; text-align: center; font-size: 32px; letter-spacing: 10px; font-weight: bold; color: #005bbb;">
                            ${otp}
                        </div>
                        <p>This OTP is valid for 10 minutes.</p>
                        <p style="color: #666; font-size: 12px;">If you didn't request this OTP, please ignore this email.</p>
                    </div>
                `
            };

            await this.transporter.sendMail(mailOptions);
            return true;
        } catch (error) {
            console.error('Email sending error:', error);
            return false;
        }
    }

    async sendOTPSMS(phone, otp) {
        // Implement SMS service using Twilio or other provider
        console.log(`SMS OTP ${otp} sent to ${phone}`);
        return true; // Demo implementation
    }
}

module.exports = new OTPService();