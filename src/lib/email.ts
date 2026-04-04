import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendOtpEmail(to: string, otp: string) {
    try {
        const { data, error } = await resend.emails.send({
            from: process.env.RESEND_FROM_EMAIL || "Lovix AI <noreply@lovix.ai>",
            to: [to],
            subject: "Password Reset Code - Lovix AI",
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                </head>
                <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5; margin: 0; padding: 20px;">
                    <div style="max-width: 480px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; padding: 40px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);">
                        <div style="text-align: center; margin-bottom: 32px;">
                            <h1 style="color: #1a1a1a; font-size: 24px; font-weight: 600; margin: 0;">Password Reset</h1>
                        </div>
                        
                        <p style="color: #4a4a4a; font-size: 16px; line-height: 1.6; margin: 0 0 24px;">
                            You requested to reset your password. Use the verification code below to continue:
                        </p>
                        
                        <div style="background-color: #f8f9fa; border-radius: 8px; padding: 24px; text-align: center; margin-bottom: 24px;">
                            <span style="font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #1a1a1a;">${otp}</span>
                        </div>
                        
                        <p style="color: #6b7280; font-size: 14px; line-height: 1.5; margin: 0 0 16px;">
                            This code will expire in <strong>10 minutes</strong>.
                        </p>
                        
                        <p style="color: #6b7280; font-size: 14px; line-height: 1.5; margin: 0;">
                            If you didn't request this password reset, you can safely ignore this email.
                        </p>
                        
                        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 32px 0;">
                        
                        <p style="color: #9ca3af; font-size: 12px; text-align: center; margin: 0;">
                            Lovix AI - Build faster with AI
                        </p>
                    </div>
                </body>
                </html>
            `,
            text: `Your password reset code is: ${otp}\n\nThis code will expire in 10 minutes.\n\nIf you didn't request this, you can ignore this email.`,
        });

        if (error) {
            console.error("Resend error:", error);
            return { success: false, error: error.message };
        }

        return { success: true, data };
    } catch (error) {
        console.error("Email send error:", error);
        return { success: false, error: "Failed to send email" };
    }
}
