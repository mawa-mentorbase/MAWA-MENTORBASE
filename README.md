# MA'WA MentorBase

Next.js App Router, TypeScript, Tailwind CSS v4, and Lucide React.

## Local development

Requires Node.js 20.9 or newer.

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local`.
3. Configure the environment variables described below.
4. Start the site with `npm run dev`.

Useful commands:

    npm run typecheck
    npm run build
    npm start

## Production setup (Vercel + MongoDB Atlas)

1. Create a MongoDB Atlas database user with read/write access to the site database. Restrict Atlas network access to the Vercel egress addresses available for your plan; do not leave the database open to all IP addresses. Use a dedicated database user and a strong password.
2. Add these variables to the Vercel project settings and local `.env.local`:
   - `MONGODB_URI`: the Atlas connection string; keep it secret.
   - `MONGODB_DB_NAME`: database name, for example `mawa_mentorbase`.
   - `ADMIN_EMAIL`: the single email allowed to sign in to `/admin`.
   - `ADMIN_PASSWORD`: a unique password with at least 12 characters.
   - `AUTH_SECRET`: a randomly generated secret with at least 32 characters.
3. Configure the same variables for Vercel Production and Preview environments as appropriate. Never commit `.env.local`, database credentials, admin passwords, or `AUTH_SECRET`.
4. Deploy to Vercel. The first request to `/api/settings` serves the default site settings; admin edits are stored in Atlas and shared with all visitors.
5. Test admin sign-in, saving fees/settings, and the WhatsApp links after deployment. The WhatsApp contact is configured in `lib/config.ts`.

Admin sessions use server-validated credentials and a signed, HttpOnly cookie. All settings writes require that session. Student and teacher inquiry details are passed to WhatsApp only; the site does not store those inquiries in MongoDB. A Privacy Notice is available in the footer and linked from the inquiry forms.

## Project structure

    app/                 routes, API handlers, global styles
    components/          page sections, forms, admin dashboard, settings provider
    lib/config.ts        public WhatsApp contact
    lib/admin-auth.ts    server-side admin session validation
    lib/mongodb.ts       MongoDB Atlas connection
    lib/settings-store.ts shared settings contract, defaults, and validation
    public/images/       logos and hero illustrations
