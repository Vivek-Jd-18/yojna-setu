# Phase 3: Authentication – YojnaSetu

- **Email/Password:** Registration, email verification, sign-in, forgot password, and password reset via Supabase Auth (`authService.ts`).
- **Phone OTP (+91):** Indian 10-digit mobile number validation and E.164 normalization (`+91XXXXXXXXXX`) via `normalizeIndianPhone()`, `signInWithOtp()`, and `verifyOtp()`. Requires an external SMS provider configured in Supabase.
- **Screens:** `RegisterScreen`, `LoginScreen`, `OtpVerificationScreen`, `EmailVerificationScreen`, `ForgotPasswordScreen`, `ResetPasswordScreen`.
