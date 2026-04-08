const nodemailer = require('nodemailer');

// Create transporter using Gmail
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Verify transporter configuration
transporter.verify((error, success) => {
    if (error) {
        console.log('❌ Email service error:', error);
    } else {
        console.log('✅ Email service is ready');
    }
});

const sendOTPEmail = async (email, otp, name = 'User') => {
    const mailOptions = {
        from: `"YATRI" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Your OTP for YATRIRegistration',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        background-color: #f4f4f4;
                        margin: 0;
                        padding: 0;
                    }
                    .container {
                        max-width: 600px;
                        margin: 40px auto;
                        background-color: #ffffff;
                        border-radius: 12px;
                        overflow: hidden;
                        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                    }
                    .header {
                        background: linear-gradient(135deg, #000000 0%, #333333 100%);
                        padding: 30px;
                        text-align: center;
                    }
                    .logo {
                        color: #ffffff;
                        font-size: 32px;
                        font-weight: bold;
                        margin: 0;
                    }
                    .content {
                        padding: 40px 30px;
                    }
                    .greeting {
                        font-size: 20px;
                        color: #333333;
                        margin-bottom: 20px;
                    }
                    .message {
                        font-size: 16px;
                        color: #666666;
                        line-height: 1.6;
                        margin-bottom: 30px;
                    }
                    .otp-box {
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        border-radius: 12px;
                        padding: 30px;
                        text-align: center;
                        margin: 30px 0;
                    }
                    .otp-label {
                        color: #ffffff;
                        font-size: 14px;
                        margin-bottom: 10px;
                        opacity: 0.9;
                    }
                    .otp-code {
                        font-size: 48px;
                        font-weight: bold;
                        color: #ffffff;
                        letter-spacing: 8px;
                        margin: 10px 0;
                        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
                    }
                    .expiry {
                        color: #ffffff;
                        font-size: 13px;
                        margin-top: 15px;
                        opacity: 0.8;
                    }
                    .warning {
                        background-color: #fff3cd;
                        border-left: 4px solid #ffc107;
                        padding: 15px;
                        margin: 20px 0;
                        border-radius: 4px;
                    }
                    .warning-text {
                        color: #856404;
                        font-size: 14px;
                        margin: 0;
                    }
                    .footer {
                        background-color: #f8f9fa;
                        padding: 20px 30px;
                        text-align: center;
                        border-top: 1px solid #e9ecef;
                    }
                    .footer-text {
                        color: #6c757d;
                        font-size: 13px;
                        margin: 5px 0;
                    }
                    .features {
                        display: flex;
                        justify-content: space-around;
                        margin: 30px 0;
                        padding: 20px 0;
                        border-top: 1px solid #e9ecef;
                        border-bottom: 1px solid #e9ecef;
                    }
                    .feature {
                        text-align: center;
                        flex: 1;
                    }
                    .feature-icon {
                        font-size: 24px;
                        margin-bottom: 8px;
                    }
                    .feature-text {
                        font-size: 12px;
                        color: #666666;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1 class="logo">UBER CLONE</h1>
                    </div>
                    
                    <div class="content">
                        <h2 class="greeting">Hello ${name}! 👋</h2>
                        
                        <p class="message">
                            Thank you for signing up with Uber Clone! To complete your registration, 
                            please verify your email address using the OTP below.
                        </p>
                        
                        <div class="otp-box">
                            <div class="otp-label">YOUR VERIFICATION CODE</div>
                            <div class="otp-code">${otp}</div>
                            <div class="expiry">⏱️ Valid for 5 minutes</div>
                        </div>
                        
                        <div class="warning">
                            <p class="warning-text">
                                <strong>⚠️ Security Notice:</strong> Never share this OTP with anyone. 
                                Our team will never ask for your OTP.
                            </p>
                        </div>
                        
                        <div class="features">
                            <div class="feature">
                                <div class="feature-icon">🚗</div>
                                <div class="feature-text">Ride Anywhere</div>
                            </div>
                            <div class="feature">
                                <div class="feature-icon">🛡️</div>
                                <div class="feature-text">Safe & Secure</div>
                            </div>
                            <div class="feature">
                                <div class="feature-icon">💳</div>
                                <div class="feature-text">Easy Payment</div>
                            </div>
                        </div>
                        
                        <p class="message">
                            If you didn't request this code, please ignore this email.
                        </p>
                    </div>
                    
                    <div class="footer">
                        <p class="footer-text">© 2024 Uber Clone. All rights reserved.</p>
                        <p class="footer-text">This is an automated email, please do not reply.</p>
                    </div>
                </div>
            </body>
            </html>
        `
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('✅ OTP email sent:', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('❌ Error sending OTP email:', error);
        throw new Error('Failed to send OTP email');
    }
};

module.exports = { sendOTPEmail };
