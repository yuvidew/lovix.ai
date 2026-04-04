import { z } from "zod";
import { baseProcedure, createTRPCRouter } from "@/trpc/init";
import { TRPCError } from "@trpc/server";
import crypto from "crypto";
import { hashPassword } from "@/lib/password";
import { sendOtpEmail } from "@/lib/email";

// Generate a 6-digit OTP
function generateOTP(): string {
    return crypto.randomInt(100000, 999999).toString();
}

// Generate a secure reset token
function generateResetToken(): string {
    return crypto.randomBytes(32).toString("hex");
}

export const authRouter = createTRPCRouter({
    // Step 1: Request password reset - sends OTP to email
    forgotPassword: baseProcedure
        .input(
            z.object({
                email: z.string().email("Please enter a valid email address"),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const { email } = input;

            // Check if user exists
            const user = await ctx.db.user.findUnique({
                where: { email },
            });

            if (!user) {
                // For security, don't reveal if email exists
                return { message: "If an account exists, a verification code has been sent" };
            }

            // Generate OTP
            const otp = generateOTP();
            const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

            // Delete any existing verification codes for this email
            await ctx.db.verification.deleteMany({
                where: { identifier: email },
            });

            // Store the OTP in verification table
            await ctx.db.verification.create({
                data: {
                    identifier: email,
                    value: otp,
                    expiresAt,
                },
            });

            // Send OTP via email
            const emailResult = await sendOtpEmail(email, otp);
            
            if (!emailResult.success) {
                // Log for debugging but still return success for security
                console.error(`Failed to send OTP email to ${email}:`, emailResult.error);
            }

            return { message: "Verification code sent successfully" };
        }),

    // Step 2: Verify OTP and get reset token
    verifyOtp: baseProcedure
        .input(
            z.object({
                email: z.string().email(),
                otp: z.string().length(6, "OTP must be 6 digits"),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const { email, otp } = input;

            // Find the verification record
            const verification = await ctx.db.verification.findFirst({
                where: {
                    identifier: email,
                    value: otp,
                },
            });

            if (!verification) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Invalid verification code",
                });
            }

            // Check if OTP is expired
            if (new Date() > verification.expiresAt) {
                // Delete expired OTP
                await ctx.db.verification.delete({
                    where: { id: verification.id },
                });
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Verification code has expired",
                });
            }

            // Delete the used OTP
            await ctx.db.verification.delete({
                where: { id: verification.id },
            });

            // Generate a reset token
            const resetToken = generateResetToken();
            const resetTokenExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

            // Store the reset token
            await ctx.db.verification.create({
                data: {
                    identifier: `reset:${email}`,
                    value: resetToken,
                    expiresAt: resetTokenExpiry,
                },
            });

            return { 
                message: "OTP verified successfully",
                resetToken,
            };
        }),

    // Step 3: Reset password with token
    resetPassword: baseProcedure
        .input(
            z.object({
                email: z.string().email(),
                resetToken: z.string().min(1, "Reset token is required"),
                newPassword: z
                    .string()
                    .min(8, "Password must be at least 8 characters")
                    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
                    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
                    .regex(/[0-9]/, "Password must contain at least one number"),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const { email, resetToken, newPassword } = input;

            // Find the reset token verification record
            const verification = await ctx.db.verification.findFirst({
                where: {
                    identifier: `reset:${email}`,
                    value: resetToken,
                },
            });

            if (!verification) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Invalid or expired reset token",
                });
            }

            // Check if token is expired
            if (new Date() > verification.expiresAt) {
                await ctx.db.verification.delete({
                    where: { id: verification.id },
                });
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Reset token has expired",
                });
            }

            // Find the user
            const user = await ctx.db.user.findUnique({
                where: { email },
            });

            if (!user) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "User not found",
                });
            }

            // Hash the new password (using scrypt to match better-auth)
            const hashedPassword = await hashPassword(newPassword);

            // Update the password in the Account table (better-auth stores passwords there)
            await ctx.db.account.updateMany({
                where: {
                    userId: user.id,
                    providerId: "credential",
                },
                data: {
                    password: hashedPassword,
                },
            });

            // Delete the used reset token
            await ctx.db.verification.delete({
                where: { id: verification.id },
            });

            // Invalidate all existing sessions for security
            await ctx.db.session.deleteMany({
                where: { userId: user.id },
            });

            return { message: "Password reset successfully" };
        }),
});
