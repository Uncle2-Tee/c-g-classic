# C&G Classic

Premium suit catalogue with WhatsApp ordering and a protected admin area for products, categories, and image uploads.

## Stack

- Next.js App Router and TypeScript
- Prisma ORM with Supabase PostgreSQL
- NextAuth credentials login
- Cloudinary image uploads
- Tailwind CSS

## Run locally

1. Install Node.js 22 or newer and create a Supabase project.
2. Copy `.env.example` to `.env` and enter the Supabase PostgreSQL connection string, app secrets, and Cloudinary credentials. Cloudinary is required for product image uploads.
3. Configure `DIRECT_URL` with the direct Supabase database connection (port `5432`) for Prisma migrations. `DATABASE_URL` can use the Supabase pooler (port `6543`) for app runtime.
4. From the workspace root (`CG-Classic`), run:

   ```sh
   npm install --prefix cg-classic-suits
   npm run dev
   ```

   To run from inside the application directory instead:

   ```sh
   cd cg-classic-suits
   npm install
   npx prisma migrate deploy
   npm run db:seed
   npm run dev
   ```

5. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`, then run `npm run db:seed` to create or update the admin login. Restart `npm run dev` after changing `.env`, then open `http://localhost:3000`.

## Deploy to Netlify

This is a full-stack Next.js app. Deploy it to a Node.js host with Next.js support (for example Netlify or Vercel); it cannot run as a plain static HTML site.

1. Create a Git repository for this project and push it to GitHub, GitLab, or Bitbucket. Do not commit `.env` or any credentials.
2. In Netlify, import that repository. Netlify detects Next.js automatically. Use the project root as the base directory, `npm run build` as the build command, and leave the publish directory unset.
3. Create a **Supabase PostgreSQL** database. Set `DIRECT_URL` to the direct database connection (host `db.<project-ref>.supabase.co`, port `5432`) for Prisma migrations. Set `DATABASE_URL` to the pooled connection (port `6543`) for application runtime, or use the direct connection for both.
4. Add these environment variables in the hosting dashboard for the production deploy:

   | Variable | Value |
   | --- | --- |
   | `DATABASE_URL` | Supabase PostgreSQL connection URL (pooled connection recommended for runtime) |
   | `DIRECT_URL` | Direct Supabase PostgreSQL connection URL for migrations |
   | `NEXTAUTH_URL` | The public site URL, such as `https://your-domain.example` |
   | `NEXTAUTH_SECRET` | A long, random secret unique to production |
   | `RESEND_API_KEY` | Resend API key used to send administrator password recovery links |
   | `RESEND_FROM_EMAIL` | Sender address on a domain verified with Resend |
   | `ADMIN_EMAIL` | Email address used for the seeded admin login |
   | `ADMIN_PASSWORD` | Strong, unique password used when creating/resetting the seeded admin |
   | `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
   | `CLOUDINARY_API_KEY` | Cloudinary API key |
   | `CLOUDINARY_API_SECRET` | Cloudinary API secret |
   | `NEXT_PUBLIC_DEVELOPER_NAME` | Optional public footer credit name |
   | `NEXT_PUBLIC_DEVELOPER_EMAIL` | Optional public footer contact email |

5. Apply the schema to the hosted database with `npx prisma migrate deploy` using `DIRECT_URL`, then create the first admin and default catalogue data with `npm run db:seed`. Run the seed only once for initial setup; it updates the seeded admin password and sample records when run again.
6. Trigger the Netlify deploy and open the site URL. Confirm the catalogue, WhatsApp links, `/admin/login`, and an image upload. The admin signs in with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` values used when the seed was run.

Environment variables must be set in the hosting dashboard as well as any local `.env` file. Keep database and Cloudinary secrets server-side; only the two `NEXT_PUBLIC_...` values are intended to be public.

## Admin account

After signing in, use **Admin → Account** (`/admin/account`) to update the admin email and/or password. The current password is required to save changes, and a new password must be at least 12 characters. You will be signed out after the update and must sign in again with the updated credentials.

The admin email and password are stored in the database. Changing `ADMIN_EMAIL` or `ADMIN_PASSWORD` in the hosting dashboard does not change an existing login; those variables are used by the seed script to create or update its configured admin account.

Use **Forgot your password?** on `/admin/login` to send a one-time, 30-minute reset link to `cngclassics1@gmail.com`. Password recovery uses Resend, so configure `RESEND_API_KEY` and a `RESEND_FROM_EMAIL` address on a domain verified with Resend in both local and hosting environments. Apply the database migration with `npx prisma migrate deploy` before using the recovery flow.

## Deployment notes

- The app uses Supabase PostgreSQL through Prisma. A hosted, internet-reachable PostgreSQL database is required for production.
- Cloudinary is already the image host; uploaded image URLs are stored in PostgreSQL.
- Database migrations are stored in `prisma/migrations`. Use `prisma migrate deploy` for production; use `prisma migrate dev` only for local development.
- `prisma/seed.ts` is for initial catalogue/admin setup and is not part of the hosting build.
- The build command is `npm run build` (`prisma generate && next build`).
- The project is currently pinned to Next.js 14.1.0. Next.js 14 is outside the vendor's supported release lines, so upgrade to a currently supported Next.js release before accepting public production traffic.
"# c-g-classic" 
