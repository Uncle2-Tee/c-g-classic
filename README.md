# C&G Classic

Premium suit catalogue with WhatsApp ordering and a protected admin area for products, categories, and image uploads.

## Stack

- Next.js App Router and TypeScript
- Prisma ORM with MySQL
- NextAuth credentials login
- Cloudinary image uploads
- Tailwind CSS

## Run locally

1. Install Node.js 22 or newer and MySQL.
2. Copy `.env.example` to `.env` and enter the local MySQL credentials and app secrets.
3. Create the `cg_classic` database and a separate `cg_classic_shadow` database for local Prisma development.
4. In the project directory, run:

   ```sh
   npm install
   npx prisma migrate dev --name init
   npm run db:seed
   npm run dev
   ```

5. Open `http://localhost:3000`. The seed creates the admin account `admin@cgclassic.com`; set its password through `ADMIN_INITIAL_PASSWORD` before seeding.

## Deploy to Netlify

This is a full-stack Next.js app. Deploy it to a Node.js host with Next.js support (for example Netlify or Vercel); it cannot run as a plain static HTML site.

1. Create a Git repository for this project and push it to GitHub, GitLab, or Bitbucket. Do not commit `.env` or any credentials.
2. In Netlify, import that repository. Netlify detects Next.js automatically. Use the project root as the base directory, `npm run build` as the build command, and leave the publish directory unset.
3. Create a **hosted MySQL** database. Do not use `localhost` or a database on a personal computer: the deployed website runs on the hosting provider and cannot reach it. Create the database schema with `npx prisma migrate deploy` from a trusted terminal after configuring the production connection string.
4. Add these environment variables in the hosting dashboard for the production deploy:

   | Variable | Value |
   | --- | --- |
   | `DATABASE_URL` | Hosted MySQL connection URL, including any TLS options required by the database provider |
   | `SHADOW_DATABASE_URL` | A separate hosted MySQL database URL required by this Prisma schema; never point it at the production database |
   | `NEXTAUTH_URL` | The public site URL, such as `https://your-domain.example` |
   | `NEXTAUTH_SECRET` | A long, random secret unique to production |
   | `ADMIN_INITIAL_PASSWORD` | A strong, unique password used only when creating/resetting the seeded admin |
   | `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
   | `CLOUDINARY_API_KEY` | Cloudinary API key |
   | `CLOUDINARY_API_SECRET` | Cloudinary API secret |
   | `NEXT_PUBLIC_DEVELOPER_NAME` | Optional public footer credit name |
   | `NEXT_PUBLIC_DEVELOPER_EMAIL` | Optional public footer contact email |

5. Apply the initial schema to the hosted database with `npx prisma migrate deploy`, then create the first admin and default catalogue data with `npm run db:seed`. Run the seed only once for initial setup; it updates the seeded admin password and sample records when run again.
6. Trigger the Netlify deploy and open the site URL. Confirm the catalogue, WhatsApp links, `/admin/login`, and an image upload. The admin login is `admin@cgclassic.com` with the password set in `ADMIN_INITIAL_PASSWORD` when the seed was run.

Environment variables must be set in the hosting dashboard as well as any local `.env` file. Keep database and Cloudinary secrets server-side; only the two `NEXT_PUBLIC_...` values are intended to be public.

## Deployment notes

- The app currently uses MySQL through Prisma. A managed, internet-reachable MySQL database is required for production.
- Cloudinary is already the image host; uploaded image URLs are stored in MySQL.
- Database migrations are stored in `prisma/migrations`. Use `prisma migrate deploy` for production; use `prisma migrate dev` only for local development.
- `prisma/seed.ts` is for initial catalogue/admin setup and is not part of the hosting build.
- The build command is `npm run build` (`prisma generate && next build`).
- The project is currently pinned to Next.js 14.1.0. Next.js 14 is outside the vendor's supported release lines, so upgrade to a currently supported Next.js release before accepting public production traffic.
"# c-g-classic" 
