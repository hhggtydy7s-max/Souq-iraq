# SOUQ IRAQ — starter MVP

This is a starter project, not a finished production app.

## Included
- Expo / React Native starter
- Kurdish, Arabic and English language selector (starter translations)
- Supabase phone OTP sign-in foundation
- Listing creation and listing feed
- WhatsApp contact link
- Initial SQL schema and row-level security policies

## Setup
1. Install Node.js and Expo tooling on a computer.
2. Create a Supabase project under your own account.
3. In Supabase SQL Editor, run `supabase/schema.sql`.
4. Enable Phone authentication and configure an SMS provider in Supabase.
5. Copy `.env.example` to `.env` and fill in your Supabase project URL and anon/public key.
6. Run `npm install` and `npx expo start`.

Never put the Supabase service-role key in the mobile app.

## Still required before launch
- Complete translations and RTL testing
- Secure ownership assignment for listing creation
- In-app chat UI and realtime messaging
- Image upload and storage policies
- Moderation, reporting, blocking and admin tools
- Privacy policy, terms, abuse prevention and security review
- Testing on real iOS/Android devices
- Apple App Store and Google Play developer accounts and release builds

Create GitHub, Supabase, Expo, Apple and Google accounts in your own name and keep their passwords private. Do not send passwords or secret keys in chat.
