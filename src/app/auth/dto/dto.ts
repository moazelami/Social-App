
import { z } from "zod";
import { Gender } from "../../../lib/enum/enum.js";

const emailSchema = z.string().trim().toLowerCase().pipe(z.email());

// Registration
export const registerDTO = z.object({
    userName: z.string().trim().min(3),
    email: emailSchema,
    password: z.string().trim().min(8).max(16),
    phoneNumber: z.string().optional(),
    gender: z.enum(Gender).optional(),
});

export type RegisterDto = z.infer<typeof registerDTO>;

// Login
export const loginDTO = z.object({
    email: emailSchema,
    password: z.string().trim().min(8).max(16),
});

export type LoginDto = z.infer<typeof loginDTO>;

// Email Verification
export const verifyAccountDTO = z.object({
    email: emailSchema,
    code: z.string().trim().length(6),
});

export type VerifyAccountDto = z.infer<typeof verifyAccountDTO>;

// Send OTP
export const sendDTO = z.object({
    email: emailSchema,
});

export type SendOtpDto = z.infer<typeof sendDTO>;

// Reset Password
export const resetPasswordDTO = z.object({
    email: emailSchema,
    code: z.string().trim().length(6),
    newPassword: z.string().trim().min(8).max(16),
});

export type ResetPasswordDto = z.infer<typeof resetPasswordDTO>;

// Google Login
export const googleLoginDTO = z.object({
    idToken: z.string().min(1),
});

export type GoogleLoginDto = z.infer<typeof googleLoginDTO>;

// Confirm Two Factor Enable
export const confirmTwoFactorEnableDTO = z.object({
    code: z.string().regex(/^\d{6}$/, "Code must be 6 digits"),
});

export type ConfirmTwoFactorEnableDto = z.infer<typeof confirmTwoFactorEnableDTO>;

// Confirm Two Factor Login
export const confirmTwoFactorLoginDTO = z.object({
    email: emailSchema,
    code: z.string().regex(/^\d{6}$/, "Code must be 6 digits"),
});

export type ConfirmTwoFactorLoginDto = z.infer<typeof confirmTwoFactorLoginDTO>;
