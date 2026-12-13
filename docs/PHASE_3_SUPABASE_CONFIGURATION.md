# Phase 3: Supabase Auth Configuration – YojnaSetu

1. **Email Auth:** Enable Email provider in Supabase Dashboard -> Authentication -> Providers. Configure SMTP if custom email branding is desired.
2. **Phone OTP (Optional / Paid):** Enable Phone provider and configure an SMS provider (e.g., Twilio, MessageBird, Vonage) in Supabase. Provider charges apply; SMS OTP will not deliver until configured.
3. **Redirect URLs:** Add your Expo deep-link scheme (`yojnasetu://`) to Supabase -> Authentication -> URL Configuration for password recovery links.
