# Nebula Forge Digital Studio

Multi-project commercialization portfolio company website.

## Tech Stack

- **Framework**: Next.js 16 (App Router) + React 19
- **Styling**: Tailwind CSS v4 with Nebula Forge design tokens
- **Database**: Supabase (PostgreSQL)
- **Caching**: Upstash Redis (with in-memory fallback)
- **Hosting**: Vercel
- **Package Manager**: pnpm

## Getting Started

```bash
# Install dependencies
pnpm install

# Set up environment
cp .env.example .env.local
# Fill in your Supabase and Upstash credentials

# Run the initial database migration
# Execute supabase/001_initial_schema.sql in your Supabase SQL editor

# Start development server
pnpm dev
```

## Project Structure

- `app/` - Next.js App Router pages and API routes
- `components/` - Shared UI components
- `lib/` - Business logic, feature flags, Supabase clients
- `supabase/` - Database migrations
- `types/` - TypeScript type definitions

## Feature Flags

All features are gated behind feature flags defined in `lib/feature-flags.ts`. Flags can be toggled via the admin dashboard at `/admin/feature-flags`.

## Admin Access

Admin accounts must be provisioned directly in the Supabase Auth dashboard. No public signup exists.

1. Create a user in Supabase Auth
2. Insert a row in `profiles` table with `role = 'admin'`
3. Access the admin panel at `/admin/login`

## Pages

- `/` - Home page with product portfolio
- `/about` - Company story, values, team
- `/contact` - Contact form and inquiry channels
- `/careers` - Job listings (feature-flagged)
- `/partners` - Partner inquiry form
- `/upcoming` - Upcoming projects pipeline
- `/blog` - Blog posts
- `/legal/terms` - Terms of service
- `/legal/privacy` - Privacy policy
- `/legal/cookies` - Cookie policy
- `/admin` - Admin dashboard (restricted)
