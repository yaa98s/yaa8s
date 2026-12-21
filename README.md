# yaa8s — Phase 1 starter (corrected)

A mobile-first Next.js 15 + React 19 + TypeScript + Tailwind starter for the yaa8s platform.

## What is included
- Arabic-first responsive feed with Arabic, English, Turkish and Persian labels; RTL/LTR switching.
- Dark/light appearance toggle.
- Supabase email/password signup and sign-in, plus Google OAuth button (Google must be enabled in Supabase first).
- Supabase-backed text posts and a first-25-post feed after configuration.
- SQL foundation for profiles, posts, groups, conversations, messages, bookmarks and blocks.
- Basic web app manifest only.

## Important: what is not finished
This is a starter, not a finished social network. Group management, chat screens and sending messages, image uploads, stories, comments, likes, follow system, moderation tools, service worker/offline mode, install icons, phone OTP and WebRTC are not implemented yet. The visible group/chat tabs are placeholders. Saved posts currently stay in browser state and are not persisted to the database.

## Requirements
- Node.js 20 or newer.
- A Supabase project.

## Run locally
1. Clone the repository or extract the ZIP archive.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Put your Supabase project URL and anon/publishable key in `.env.local`. The app uses only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. In Supabase SQL Editor, run `supabase/schema.sql`.
6. In Supabase Authentication settings, configure the site URL and allowed redirect URLs. Enable Google only if you want that button to work.
7. Run `npm run dev` and open the local URL printed in the terminal.

## Deploy to Vercel
1. Push the project files (not the ZIP archive) to GitHub and import the repository in Vercel.
2. In Vercel, open the project and go to **Settings → Environment Variables**.
3. Add `NEXT_PUBLIC_SUPABASE_URL` with the Project URL from **Supabase → Project Settings → API**.
4. Add `NEXT_PUBLIC_SUPABASE_ANON_KEY` with the project's anon/public key from the same Supabase page.
5. Select the environments where each variable should be available (Production, Preview, and/or Development), then save.
6. Redeploy the project so the new values are included in the build.

## Security notes
- Never put a Supabase service-role key in browser code or in `NEXT_PUBLIC_*` variables.
- The SQL policies are designed as a starter and should receive a security review before public launch.
- The conversation membership policy currently allows a user to add themselves only to a conversation they created; a trusted invitation flow is still needed for multi-user conversations.
- Before image uploads, create a private `user-media` Storage bucket and add owner-folder policies.
- Enable Realtime for `public.messages` only after implementing and testing the chat UI.
