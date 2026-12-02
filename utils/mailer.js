const nodemailer = require("nodemailer");

function createTransporter() {
    const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER;
    const smtpPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD;

    if (!smtpUser || !smtpPass) {
        return null;
    }

    if (process.env.SMTP_HOST) {
        return nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT || 587),
            secure: process.env.SMTP_SECURE === "true",
            auth: {
                user: smtpUser,
                pass: smtpPass
            }
        });
    }

    // Default to Gmail service when GMAIL_USER / SMTP_USER is provided without custom host
    return nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: smtpUser,
            pass: smtpPass
        }
    });
}

async function sendOtpEmail({ to, otp, purpose, name }) {
    const transporter = createTransporter();
    const actionLabel = purpose === "signup" ? "Account Registration" : "Login Verification";
    const greeting = name ? `Hi ${name},` : "Hello,";

    if (!transporter) {
        console.log(`[RentEase OTP - Dev Preview] ${actionLabel} OTP for ${to}: ${otp}`);
        return {
            delivered: false,
            deliveryMode: "dev-preview"
        };
    }

    const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || process.env.GMAIL_USER;

    await transporter.sendMail({
        from: `"RentEase Security" <${fromAddress}>`,
        to,
        subject: `RentEase ${actionLabel} OTP: ${otp}`,
        text: `${greeting}\n\nYour RentEase verification OTP is: ${otp}\nThis code expires in 5 minutes. Do not share it with anyone.\n\n- RentEase Team`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
                <h2 style="color: #2878ff; margin-top: 0;">🏠 RentEase Verification</h2>
                <p style="color: #334155; font-size: 15px;">${greeting}</p>
                <p style="color: #334155; font-size: 15px;">Use the 6-digit code below to complete your <strong>${actionLabel}</strong>:</p>
                <div style="background: #eef4ff; border: 1px dashed #2878ff; border-radius: 10px; padding: 16px; text-align: center; margin: 20px 0;">
                    <span style="font-size: 30px; font-weight: 800; letter-spacing: 8px; color: #0f172a;">${otp}</span>
                </div>
                <p style="color: #64748b; font-size: 13px;">This OTP is valid for <strong>5 minutes</strong>. If you did not request this, you can safely ignore this email.</p>
            </div>
        `
    });

    return {
        delivered: true,
        deliveryMode: "smtp"
    };
}

module.exports = { sendOtpEmail };
